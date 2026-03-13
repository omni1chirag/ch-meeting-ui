"use client";

import { ScopeHeader } from "./_components/scope-header";

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="flex flex-1 flex-col overflow-hidden min-w-0 h-full min-h-0">
      <ScopeHeader />
      <main className="flex-1 overflow-y-auto bg-background">
        {children}
      </main>
    </div>
  );
}
