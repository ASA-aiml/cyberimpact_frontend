"use client";
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useUser } from '@/contexts/UserContext';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';

export default function NavSidebar() {
    const pathname = usePathname();
    const { user } = useUser();

    const handleSignOut = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out:", error);
        }
    };

    const navItems = [
        { name: 'Executive Dashboard', href: '/dashboard', icon: '📊' },
        { name: 'Vulnerability Intelligence', href: '/dashboard/scanner', icon: '🛡️' },
        { name: 'Data Ingestion', href: '/dashboard/documents', icon: '📁' },
        { name: 'Profile', href: '/dashboard/profile', icon: '👤' },
    ];

    return (
        <aside className="fixed left-0 top-0 z-40 h-screen w-72 bg-[#15171b] border-r border-[#2a2d33] flex flex-col shadow-2xl">
            {/* Logo area */}
            <div className="flex h-24 items-center px-8 border-b border-[#2a2d33]">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <span className="text-xl">🛡️</span>
                    </div>
                    <div>
                        <h1 className="text-lg font-bold text-white tracking-tight leading-none">CyberFinRisk</h1>
                        <span className="text-xs text-blue-400 font-medium tracking-wide">ENTERPRISE</span>
                    </div>
                </div>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 space-y-1 px-4 py-8">
                {navItems.map((item) => {
                    const isActive = pathname === item.href;
                    return (
                        <Link
                            key={item.name}
                            href={item.href}
                            className={`group flex items-center gap-4 rounded-xl px-4 py-3.5 text-sm font-medium transition-all duration-200 relative overflow-hidden
                                ${isActive
                                    ? 'bg-blue-600/10 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.1)]'
                                    : 'text-gray-400 hover:bg-[#1e2025] hover:text-white'
                                }`}
                        >
                            {isActive && (
                                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-blue-500 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                            )}
                            <span className={`text-xl transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`}>
                                {item.icon}
                            </span>
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            {/* Footer Area */}
            <div className="p-4 border-t border-[#2a2d33]">
                <div className="rounded-2xl bg-[#1e2025] p-4 border border-[#2a2d33] shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 p-[2px]">
                            <div className="h-full w-full rounded-full bg-[#15171b] flex items-center justify-center text-xs text-white overflow-hidden">
                                {user?.photoURL ? (
                                    <img src={user.photoURL} alt="User" className="h-full w-full object-cover" />
                                ) : (
                                    <span>{user?.displayName?.charAt(0) || 'U'}</span>
                                )}
                            </div>
                        </div>
                        <div className="flex-1 overflow-hidden">
                            <p className="truncate text-sm font-bold text-white">{user?.displayName || 'User'}</p>
                            <p className="truncate text-xs text-gray-500">{user?.email}</p>
                        </div>
                    </div>

                    <button
                        onClick={handleSignOut}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25282e] hover:bg-red-500/10 active:bg-red-500/20 border border-[#3a3d45] hover:border-red-500/30 px-4 py-2.5 text-sm font-bold text-gray-400 hover:text-red-400 transition-all duration-200"
                    >
                        <span>🚪</span> Sign Out
                    </button>
                </div>
            </div>
        </aside>
    );
}
