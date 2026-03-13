"use client";

import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionProps } from "./types";

export function EditMeetingAction({ meeting }: ActionProps) {
  const router = useRouter();
  return (
    <Button variant="outline" onClick={() => router.push(`/meetings/edit/${meeting.meetingId}`)}>
      <Pencil className="h-4 w-4 mr-1" />
      Edit
    </Button>
  );
}
