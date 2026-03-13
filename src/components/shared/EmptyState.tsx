import { Activity } from 'lucide-react';

interface EmptyStateProps {
  readonly message: string;
}

export function EmptyState({ message }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
        <Activity className="w-8 h-8 text-slate-600" />
      </div>
      <p className="text-slate-400 text-center">{message}</p>
    </div>
  );
}