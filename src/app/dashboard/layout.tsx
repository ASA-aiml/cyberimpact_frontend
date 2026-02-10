import React from 'react';
import NavSidebar from '@/components/v2/NavSidebar';

import AuthGuard from '@/components/v2/AuthGuard';

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <AuthGuard>
            <div suppressHydrationWarning className="min-h-screen bg-[#15171b] text-white selection:bg-blue-500/30 font-sans">
                {/* No more heavy background gradients, just clean dark */}

                {/* Sidebar */}
                <div suppressHydrationWarning className="fixed inset-y-0 z-50 flex w-72 flex-col">
                    <NavSidebar />
                </div>

                {/* Main Content */}
                <main className="pl-72 relative z-10">
                    <div suppressHydrationWarning className="px-8 py-8 transition-all duration-300">
                        {children}
                    </div>
                </main>
            </div>
        </AuthGuard>
    );
}
