"use client";
import React, { useEffect, useState } from 'react';
import { useUser } from "@/contexts/UserContext";
import LoginV2 from './LoginV2';

export default function AuthGuard({ children }: { children: React.ReactNode }) {
    const { user } = useUser();
    // We start with a loading state to check current auth status
    // However, since UserContext might initialize as null, we need to distinguish between "checking" and "not logged in"
    // But UserContext doesn't expose "loading" state directly.
    // The onAuthStateChanged in UserContext will trigger an update.

    // Simple approach: invalid user = show login screen
    // Better approach would be to have a global loading state in UserContext, but for now:

    // Optional: Add a small delay to avoid flicker if auth is restoring
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        // Wait a bit to see if firebase restores session
        const timer = setTimeout(() => {
            setIsChecking(false);
        }, 1000);
        return () => clearTimeout(timer);
    }, []);

    // If we have a user, render children
    if (user) {
        return <>{children}</>;
    }

    // If we don't have a user but are just starting up, show loading
    // Note: This relies on the timeout. A real "authLoading" state in context is better.
    if (isChecking) {
        return (
            <div suppressHydrationWarning className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
                <div suppressHydrationWarning className="flex flex-col items-center gap-4">
                    <div suppressHydrationWarning className="h-8 w-8 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></div>
                    <p className="text-gray-400">Verifying session...</p>
                </div>
            </div>
        );
    }

    // Otherwise show login screen
    return <LoginV2 />;
}
