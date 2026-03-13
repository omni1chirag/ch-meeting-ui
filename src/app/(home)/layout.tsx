import { ProfileProvider } from "@/components/context/profile-provider";
import { UserProvider } from "@/components/context/user-context";
import { apiServerFetch } from "@/lib/api-server-client";
import { UserProfile } from "@/types/user";
import { SidebarWrapper } from "./_components/SidebarWrapper";

export default async function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { data: userProfile } = await apiServerFetch<{ data: UserProfile }>(
    "/users/profile",
  );

  return (
    <UserProvider initialUser={userProfile}>
      <ProfileProvider initialProfile={userProfile}>
        <SidebarWrapper>{children}</SidebarWrapper>
      </ProfileProvider>
    </UserProvider>
  );
}
