"use client";
import React from 'react';
import { useUser } from "@/contexts/UserContext";

export default function UserProfile() {
    const { user } = useUser();

    if (!user) {
        return <div className="text-gray-400">Please sign in to view your profile.</div>;
    }

    return (
        <div className="rounded-2xl border border-gray-800 bg-[#0F1629]/60 p-8 backdrop-blur-xl shadow-2xl">
            <div className="flex flex-col md:flex-row items-center gap-8 border-b border-gray-800/50 pb-8">
                <div className="relative">
                    <div className="h-32 w-32 rounded-full bg-gradient-to-tr from-indigo-500 to-blue-600 p-[3px] shadow-xl shadow-blue-500/20">
                        <div className="h-full w-full rounded-full bg-[#0B1121] flex items-center justify-center overflow-hidden">
                            {user.photoURL ? (
                                <img src={user.photoURL} alt="User" className="h-full w-full object-cover" />
                            ) : (
                                <span className="text-4xl">👤</span>
                            )}
                        </div>
                    </div>
                    <div className="absolute bottom-2 right-2 h-6 w-6 rounded-full border-4 border-[#0F1629] bg-emerald-500"></div>
                </div>

                <div className="text-center md:text-left">
                    <h2 className="text-3xl font-bold text-white tracking-tight">{user.displayName || 'User'}</h2>
                    <p className="text-gray-400 font-medium">{user.email}</p>
                    <div className="mt-4 flex flex-wrap justify-center md:justify-start gap-3">
                        <span className="inline-flex items-center rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/20">
                            Active Subscription
                        </span>
                        <span className="inline-flex items-center rounded-full bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400 border border-blue-500/20">
                            Verified User
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2">
                <div className="group rounded-xl bg-gray-900/40 p-5 border border-gray-800/50 transition-colors hover:border-gray-700 hover:bg-gray-900/60">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                            <span className="text-lg">🆔</span>
                        </div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">User ID</p>
                    </div>
                    <p className="font-mono text-sm text-gray-300 break-all">{user.uid}</p>
                </div>

                <div className="group rounded-xl bg-gray-900/40 p-5 border border-gray-800/50 transition-colors hover:border-gray-700 hover:bg-gray-900/60">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                            <span className="text-lg">🕒</span>
                        </div>
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Last Sign In</p>
                    </div>
                    <p className="text-sm text-gray-300">{user.metadata.lastSignInTime}</p>
                </div>
            </div>

            <div className="mt-8">
                <h3 className="text-lg font-bold text-white mb-4">Account Settings</h3>
                <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 rounded-xl border border-gray-800/50 bg-gray-900/20">
                        <div>
                            <p className="font-medium text-white">Email Notifications</p>
                            <p className="text-xs text-gray-500">Receive weekly security summaries</p>
                        </div>
                        <div className="h-6 w-11 rounded-full bg-blue-600 relative">
                            <div className="absolute right-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm"></div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
