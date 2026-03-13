"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export function SidebarWrapper({ children }: { children: React.ReactNode }) {
  return (
    // Root: full viewport height, no overflow — single-page scroll architecture
    <div className="flex h-svh w-full overflow-hidden bg-background">
      <SidebarProvider sideBarNode={<AppSidebar />}>
        {/* SidebarInset is the right-side content pane */}
        <SidebarInset className="flex flex-col min-h-0 overflow-hidden">
          {/* Only the main content area scrolls */}
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
