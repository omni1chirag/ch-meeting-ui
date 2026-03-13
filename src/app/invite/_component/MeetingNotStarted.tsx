export function MeetingNotStarted({ startsAt }: { startsAt: string }) {
  return (
    <div className="text-center mt-auto mb-auto space-y-2">
      <h2 className="text-xl font-semibold">Meeting not started yet</h2>
      <p className="text-muted-foreground">
        Starts at {new Date(startsAt).toLocaleString()}
      </p>
    </div>
  );
}
