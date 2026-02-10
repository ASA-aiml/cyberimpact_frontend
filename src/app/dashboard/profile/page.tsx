"use client";
import React from 'react';
import UserProfile from '@/components/v2/UserProfile';

export default function ProfilePage() {
    return (
        <div className="max-w-4xl space-y-8">
            <div>
                <h1 className="text-3xl font-bold text-white">Profile</h1>
                <p className="mt-2 text-gray-400">Manage your account settings and preferences.</p>
            </div>

            <UserProfile />
        </div>
    );
}
