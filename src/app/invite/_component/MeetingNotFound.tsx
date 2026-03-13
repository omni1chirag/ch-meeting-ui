export function MeetingNotFound() {
  return (
    <div className="text-center mt-auto mb-auto space-y-2">
      <h2 className="text-xl font-semibold">Meeting not found</h2>
      <p className="text-muted-foreground">
        The meeting link may be invalid or expired.
      </p>
    </div>
  );
}
