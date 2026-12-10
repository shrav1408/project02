import { Loader2, FileText } from 'lucide-react';

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-navy-700">
      <Loader2 className="h-7 w-7 animate-spin text-skyblue-600" />
      {label ? <p className="text-sm font-medium">{label}</p> : null}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-skyblue-50">
        <FileText className="h-6 w-6 text-skyblue-600" />
      </div>
      <h3 className="font-display text-lg font-semibold text-navy-900">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-slate-500">{description}</p>
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
