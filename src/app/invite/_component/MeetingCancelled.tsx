export function MeetingCancelled({ reason }: { reason: string }) {
  return (
    <div className="text-center mt-auto mb-auto space-y-2">
      <h2 className="text-xl font-semibold">Meeting has been cancelled</h2>
      <p className="text-muted-foreground">Reason: {reason}</p>
    </div>
  );
}
