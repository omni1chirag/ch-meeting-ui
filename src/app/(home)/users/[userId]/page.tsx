import { UserForm } from "@/components/user-form";
import { apiServerFetch } from "@/lib/api-server-client";
import { AppException } from "@/lib/ApiError";
import { User } from "@/types/user";
import { notFound } from "next/navigation";

export default async function Page({ params }: { params: { userId: string } }) {
  const { userId } = await params;
  let user;

  try {
    const { data: userData } = await apiServerFetch<{
      data: User;
    }>("/users/" + userId);
    user = userData;
  } catch (e) {
    if (e instanceof AppException && e.responseCode === 404) {
      notFound();
    }
    throw e;
  }
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
        <UserForm user={user} mode="edit" />
    </div>
  );
}
