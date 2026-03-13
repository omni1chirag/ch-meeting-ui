'use client';

import AdminDashboardPage from '../(dashboard)/admin/page';
import DashboardPage from '../(dashboard)/user/page';
import { useUser } from '@/components/context/user-context';

export default function DemoApp() {
  const user = useUser();
  const isAdmin = user?.user?.roleType === 'ADMIN';
  return (
    <div className="relative min-h-screen bg-slate-950">
      {isAdmin ? (
        <div className=" text-white">
          <AdminDashboardPage/>
        </div>
      ) : (
        <div className=" text-white">
          <DashboardPage/>
        </div>
      )}
    </div>
  );
}
