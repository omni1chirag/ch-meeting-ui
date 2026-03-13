export function MeetingEnded({ endedAt }: { endedAt: string }) {
  return (
    <div className="text-center mt-auto mb-auto space-y-2">
      <h2 className="text-xl font-semibold">Meeting has ended</h2>
      <p className="text-muted-foreground">
        Ended at {new Date(endedAt).toLocaleString()}
      </p>
    </div>
  );
}
