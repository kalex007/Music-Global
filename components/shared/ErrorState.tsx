type ErrorStateProps = {
  title?: string;
  message: string;
};

export function ErrorState({
  title = "Something went wrong",
  message
}: ErrorStateProps) {
  return (
    <div className="rounded-[1.75rem] border border-app-border-strong bg-[#fff1eb] px-5 py-8 text-left">
      <h3 className="text-lg font-semibold text-app-primary-strong">{title}</h3>
      <p className="mt-2 max-w-xl text-sm leading-6 text-app-muted">{message}</p>
    </div>
  );
}

