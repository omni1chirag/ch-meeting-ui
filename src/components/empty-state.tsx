interface EmptyStateProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  title = "Nothing here",
  description = "The requested resource could not be found.",
  action,
}: EmptyStateProps) {
  return (
    <div className="flex min-h-[60vh] w-full flex-col items-center justify-center text-center px-4">
      <div className="max-w-md space-y-2">
        <h2 className="text-2xl font-semibold tracking-tight">
          {title}
        </h2>

        <p className="text-sm text-muted-foreground">
          {description}
        </p>

        {action && <div className="pt-4">{action}</div>}
      </div>
    </div>
  );
}
