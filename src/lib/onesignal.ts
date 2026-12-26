/**
 * OneSignal Web SDK v16 client helpers (Task 43 §6.5).
 * - Loads the CDN script once (StrictMode/HMR safe), no notifyButton bell —
 *   HeyRoom has its own inbox bell; opt-in happens from an explicit action.
 * - `login(user.id)` ties the OneSignal external_id to the HeyRoom account;
 *   `logout()` clears it on sign-out so subscriptions never cross accounts.
 * - Only the public App ID is used here; the REST key stays backend-only.
 */

const APP_ID = process.env.NEXT_PUBLIC_ONESIGNAL_APP_ID;
const SAFARI_WEB_ID = process.env.NEXT_PUBLIC_ONESIGNAL_SAFARI_WEB_ID;
const SDK_URL = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
const DEVICE_ID_KEY = "heyroom.web_device_id";
const REGISTERED_SUB_KEY = "heyroom.onesignal_registered_sub";

type OneSignalWindow = Window & {
  OneSignal?: OneSignalClient;
  OneSignalDeferred?: Array<(OneSignal: OneSignalClient) => void | Promise<void>>;
};

interface OneSignalClient {
  init(options: Record<string, unknown>): Promise<void>;
  Slidedown?: { promptPush(options?: Record<string, unknown>): Promise<void> };
  Notifications?: {
    isPushSupported(): boolean;
    requestPermission(): Promise<boolean>;
    permission?: boolean;
  };
  User?: {
    login(externalId: string): Promise<void>;
    logout(): Promise<void>;
    PushSubscription?: { id: string | null | undefined; optIn(): Promise<void> };
  };
  DEBUG?: { setLogLevel(level: "warn" | "info" | "trace"): void };
}

let loadPromise: Promise<OneSignalClient | null> | null = null;

function loadSdk(): Promise<OneSignalClient | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (loadPromise) return loadPromise;
  loadPromise = new Promise((resolve) => {
    const win = window as OneSignalWindow;
    if (win.OneSignal) {
      resolve(win.OneSignal);
      return;
    }
    win.OneSignalDeferred = win.OneSignalDeferred ?? [];
    win.OneSignalDeferred.push(async (OneSignal) => {
      if (!APP_ID) return;
      await OneSignal.init({
        appId: APP_ID,
        // "/" belongs to our own worker (public/sw.js, offline page) and a scope holds one worker, so push gets a
        // path that has no pages. The file stays where it was: existing subscriptions keep updating from it.
        serviceWorkerPath: "OneSignalSDKWorker.js",
        serviceWorkerParam: { scope: "/push/onesignal/" },
        ...(SAFARI_WEB_ID ? { safari_web_id: SAFARI_WEB_ID } : {}),
        // Local dev runs on http://localhost:3000 — the official dev flag from
        // the OneSignal snippet. Production HTTPS origins are unaffected.
        allowLocalhostAsSecureOrigin: true,
      });
      resolve(OneSignal);
    });
    const script = document.createElement("script");
    script.src = SDK_URL;
    script.defer = true;
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
    // Never hang the provider if the CDN is unreachable.
    setTimeout(() => {
      if (!(window as OneSignalWindow).OneSignal) resolve(null);
    }, 10_000);
  });
  return loadPromise;
}

export function isPushConfigured(): boolean {
  return Boolean(APP_ID);
}

export function browserDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = `web-${crypto.randomUUID()}`;
    window.localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

/** Register/unregister the browser subscription against the BE devices API. */
export async function registerWebDevice(
  register: (deviceId: string, subscriptionId: string) => Promise<unknown>,
): Promise<void> {
  if (typeof window === "undefined") return;
  const win = window as OneSignalWindow;
  const subscriptionId = win.OneSignal?.User?.PushSubscription?.id ?? null;
  if (!subscriptionId) return;
  const last = window.localStorage.getItem(REGISTERED_SUB_KEY);
  if (subscriptionId === last) return;
  await register(browserDeviceId(), subscriptionId);
  window.localStorage.setItem(REGISTERED_SUB_KEY, subscriptionId);
}

export function currentSubscriptionId(): string | null {
  if (typeof window === "undefined") return null;
  return (window as OneSignalWindow).OneSignal?.User?.PushSubscription?.id ?? null;
}

export async function initOneSignal(): Promise<OneSignalClient | null> {
  if (!APP_ID) return null;
  return loadSdk();
}

export async function onesignalLogin(userId: string): Promise<void> {
  const client = await initOneSignal();
  if (!client?.User) return;
  try {
    await client.User.login(String(userId));
  } catch {
    // Identity sync is best-effort; push opt-in still works without it.
  }
}

/** Whether push was ever used in this browser, so signing out must also clear it at OneSignal. */
function pushWasUsed(): boolean {
  if (typeof window === "undefined") return false;
  return (
    Boolean((window as OneSignalWindow).OneSignal) ||
    window.localStorage.getItem(REGISTERED_SUB_KEY) !== null ||
    (typeof Notification !== "undefined" && Notification.permission === "granted")
  );
}

export async function onesignalLogout(): Promise<void> {
  // Guests who never used push do not load OneSignal at all (privacy policy, section "cookie").
  if (!pushWasUsed()) return;
  const client = await initOneSignal();
  if (!client?.User) return;
  try {
    await client.User.logout();
  } catch {
    // ignore
  }
  if (typeof window !== "undefined") window.localStorage.removeItem(REGISTERED_SUB_KEY);
}

export function isPushSupported(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean((window as OneSignalWindow).OneSignal?.Notifications?.isPushSupported?.());
}

export function currentPushPermission(): "granted" | "denied" | "default" | "unsupported" {
  if (typeof window === "undefined") return "unsupported";
  if (typeof Notification === "undefined") return "unsupported";
  if (!(window as OneSignalWindow).OneSignal?.Notifications?.isPushSupported?.())
    return "unsupported";
  return Notification.permission as "granted" | "denied" | "default";
}

/**
 * Request browser notification permission. MUST be called from a user gesture
 * (Task 43 §6.5: explain first, prompt after explicit action).
 */
export async function requestPushPermission(): Promise<"granted" | "denied"> {
  const client = await initOneSignal();
  if (!client?.Notifications) return "denied";
  try {
    const granted = await client.Notifications.requestPermission();
    return granted ? "granted" : "denied";
  } catch {
    return "denied";
  }
}

export type WebPushEnableResult = {
  permission: "granted" | "denied";
  /** OneSignal subscription id once the SDK actually created one. */
  subscriptionId: string | null;
  /** Whether the subscription was registered against the BE devices API. */
  registered: boolean;
};

/**
 * Full opt-in flow with honest per-step state (Task 45 §4.4): browser
 * permission → SDK subscription → backend device registration. "Granted
 * permission" alone must never be reported as push fully enabled.
 */
export async function enableWebPush(
  register: (deviceId: string, subscriptionId: string) => Promise<unknown>,
): Promise<WebPushEnableResult> {
  const permission = await requestPushPermission();
  if (permission !== "granted") {
    return {
      permission: "denied",
      subscriptionId: currentSubscriptionId(),
      registered: false,
    };
  }
  const client = await initOneSignal();
  try {
    await client?.User?.PushSubscription?.optIn();
  } catch {
    // Fall through: some browsers create the subscription without optIn.
  }
  // The subscription id appears asynchronously after opt-in; poll briefly.
  let subscriptionId = currentSubscriptionId();
  for (let waited = 0; !subscriptionId && waited < 5000; waited += 500) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    subscriptionId = currentSubscriptionId();
  }
  if (!subscriptionId) {
    return { permission: "granted", subscriptionId: null, registered: false };
  }
  try {
    await register(browserDeviceId(), subscriptionId);
    return { permission: "granted", subscriptionId, registered: true };
  } catch {
    return { permission: "granted", subscriptionId, registered: false };
  }
}
