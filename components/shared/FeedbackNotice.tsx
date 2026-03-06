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
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-3 right-3 z-50 w-[calc(100%-1.5rem)] max-w-md rounded-xl border border-app-border bg-app-surface-strong/95 px-3 py-2 text-xs text-app-muted shadow-app backdrop-blur"
    >
      <p>{message}</p>
      {manualUrl ? (
        <p className="mt-1 break-all text-app-foreground">{manualUrl}</p>
      ) : null}
      <button
        type="button"
        onClick={onDismiss}
        className="mt-2 text-xs font-semibold text-app-primary"
      >
        Dismiss
      </button>
    </div>
  );
}

