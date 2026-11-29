import { Sidebar } from "@/components/app/sidebar";
import { CommandCenter } from "@/components/app/command-center";

import { NotificationBell } from "@/components/app/notification-bell";
import { UserAvatar } from "@/components/app/user-avatar";
import { SatsetToaster } from "@/components/ui/toaster";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-grid min-h-[100dvh] bg-[var(--color-bg)] [&:has(aside[data-collapsed=true])>main]:md:pl-[var(--sidebar-collapsed)]">
      <Sidebar />
      <CommandCenter />
      <SatsetToaster />
      {/* Mobile: 24 px samping, di bawah bilah atas. Desktop: di kanan sidebar. */}
      <main className="satset-app relative pb-[calc(112px+env(safe-area-inset-bottom))] pt-[calc(80px+env(safe-area-inset-top))] md:pb-12 md:pl-[var(--sidebar-width)] md:pt-8">
        <div className="relative mx-auto max-w-[1180px] px-6 md:px-12">
          {/* Notifikasi dan avatar desktop, ikut tergulir bersama halaman */}
          <div className="absolute right-12 top-0 z-30 hidden items-center gap-2 md:flex">
            <NotificationBell />
            <UserAvatar />
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
