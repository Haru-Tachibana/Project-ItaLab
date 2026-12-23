/** Tells other tabs of this site that the stored draft has changed. */
const CHANNEL_NAME = "italab-draft";

const channel = typeof BroadcastChannel === "undefined" ? null : new BroadcastChannel(CHANNEL_NAME);

export function announceDraftChange(): void {
  channel?.postMessage(null);
}

/** Runs the handler when another tab changed the draft. A tab never hears itself. */
export function onDraftChangedElsewhere(handler: () => void): void {
  channel?.addEventListener("message", handler);
}
