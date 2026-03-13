import { Button } from "@/components/ui/button";

interface JiraAuthModalProps {
  onClose: () => void;
  onConnect: () => void;
}

export function JiraAuthModal({ onClose, onConnect }: JiraAuthModalProps) {
  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-background p-6 rounded-xl shadow-2xl max-w-sm border border-border animate-in fade-in zoom-in duration-200">
        <h3 className="text-lg font-bold">Jira Connection Required</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Your Jira session has expired. To create this task, we need you to quickly re-authenticate.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="ghost" size="sm" onClick={onClose}>Cancel</Button>
          <Button size="sm" onClick={onConnect}>Connect Jira</Button>
        </div>
      </div>
    </div>
  );
}