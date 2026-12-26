export const INSTALL_CHANGED = "heyroom:install-changed";

/**
 * Inline script in the page's HTML: Chrome may offer its install dialog before React has started, and only once
 * per page load, so the offer is kept on `window` until somebody asks for it.
 */
export const CAPTURE_INSTALL_DIALOG = `addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.__heyroomInstall=e;dispatchEvent(new Event("${INSTALL_CHANGED}"))});addEventListener("appinstalled",function(){window.__heyroomInstall=null;dispatchEvent(new Event("${INSTALL_CHANGED}"))})`;
