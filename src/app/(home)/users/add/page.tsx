import { UserForm } from "@/components/user-form";

export default async function Page() {
  return (
    <div className="flex flex-1 flex-col gap-4 p-4">
      <UserForm mode="add"/>
    </div>
  );
}
