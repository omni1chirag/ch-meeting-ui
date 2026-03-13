import { EmptyState } from "@/components/empty-state";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <EmptyState
      title="User not found"
      description="The user you are trying to access does not exist or was removed."
      action={
        <Link href="/users">
          <Button variant="outline">Back to Users</Button>
        </Link>
      }
    />
  );
}
