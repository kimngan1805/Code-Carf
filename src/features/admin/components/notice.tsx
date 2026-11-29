import { CheckCircle2, TriangleAlert } from "lucide-react";

export function ActionNotice({
  error,
  message,
}: {
  error: string;
  message: string;
}) {
  if (error)
    return (
      <p
        role="alert"
        className="flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/10 p-3 text-sm text-destructive"
      >
        <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
        {error}
      </p>
    );
  if (message)
    return (
      <p
        role="status"
        className="flex items-center gap-2 text-sm font-medium text-success"
      >
        <CheckCircle2 className="size-4 shrink-0" aria-hidden />
        {message}
      </p>
    );
  return null;
}
