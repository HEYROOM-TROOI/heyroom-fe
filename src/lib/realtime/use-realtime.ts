"use client";

import { useContext } from "react";
import { RealtimeContext, type RealtimeContextValue } from "./realtime-provider";

/** Messaging realtime state: socket status, typing signals. */
export function useRealtime(): RealtimeContextValue {
  return useContext(RealtimeContext);
}
