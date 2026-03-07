type FeedbackNoticeProps = {
  message: string;
  manualUrl?: string | null;
  onDismiss: () => void;
};

export function FeedbackNotice({
  message,
  manualUrl,
  onDismiss
}: FeedbackNoticeProps) {
  const isSuccess = message.toLowerCase().includes("success") || message.toLowerCase().includes("copied") || message.toLowerCase().includes("saved");

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-50 w-[calc(100%-2rem)] max-w-sm animate-slide-up rounded-xl border border-app-border bg-app-surface-elevated/98 p-4 shadow-xl backdrop-blur-lg sm:bottom-6 sm:right-6"
    >
      <div className="flex items-start gap-3">
        <div className={[
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
          isSuccess ? "bg-app-success/10 text-app-success" : "bg-app-accent/10 text-app-accent"
        ].join(" ")}>
          {isSuccess ? (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-app-foreground">{message}</p>
          {manualUrl ? (
            <p className="mt-1.5 break-all rounded-lg bg-app-bg-accent px-2 py-1.5 font-mono text-xs text-app-foreground-secondary">{manualUrl}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-app-muted transition-colors hover:bg-app-bg-accent hover:text-app-foreground"
          aria-label="Dismiss notification"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

