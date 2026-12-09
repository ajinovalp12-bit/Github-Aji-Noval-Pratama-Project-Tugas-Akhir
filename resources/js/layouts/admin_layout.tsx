import type { ReactNode } from 'react';
import {
    SidebarProvider,
    SidebarInset,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import AdminSidebar from '@/components/admin/admin_sidebar';

interface AdminLayoutProps {
    children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
    return (
        <SidebarProvider>
            <AdminSidebar />

            <SidebarInset className="min-h-svh min-w-0 flex-1 bg-gray-50">
                <header className="flex h-16 shrink-0 items-center gap-4 border-b border-gray-200 bg-white px-4 md:px-6">
                    <SidebarTrigger className="text-slate-600 hover:bg-slate-100 hover:text-red-600" />

                    <div>
                        <h1 className="text-sm font-semibold text-gray-900">
                            CV Cahaya Indo Proteksi
                        </h1>
                        <p className="text-xs text-gray-500">
                            Sistem E-Commerce Admin
                        </p>
                    </div>
                </header>

                <main className="w-full min-w-0 flex-1 p-4 md:p-6">
                    {children}
                </main>
            </SidebarInset>
        </SidebarProvider>
    );
}
