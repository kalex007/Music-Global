type EmptyStateProps = {
  title: string;
  message: string;
};

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-app-border-strong bg-white/30 px-5 py-8 text-left">
      <h3 className="text-lg font-semibold text-app-foreground">{title}</h3>
      <p className="mt-2 max-w-xl text-sm leading-6 text-app-muted">{message}</p>
    </div>
  );
}

