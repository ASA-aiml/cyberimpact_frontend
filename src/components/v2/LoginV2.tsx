"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { auth } from "@/lib/firebase";
import axios from "axios";
import { API_ENDPOINTS } from "@/config/api";

export default function LoginV2() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleLogin = async () => {
        setLoading(true);
        setError(null);
        const provider = new GoogleAuthProvider();

        try {
            const result = await signInWithPopup(auth, provider);
            const idToken = await result.user.getIdToken();

            // Verify with backend
            try {
                await axios.get(API_ENDPOINTS.verifyAuth, {
                    headers: {
                        Authorization: `Bearer ${idToken}`
                    }
                });
            } catch (backendError) {
                console.warn("Backend verification warning:", backendError);
            }

            // Redirect to dashboard
            router.push("/dashboard");

        } catch (err: any) {
            console.error("Login Error Full Object:", err);
            console.error("Login Error Code:", err.code);
            console.error("Login Error Message:", err.message);

            let errorMessage = "Authentication failed. Please try again.";
            if (err.code === 'auth/popup-closed-by-user') {
                errorMessage = "Login cancelled by user.";
            } else if (err.code === 'auth/cancelled-popup-request') {
                errorMessage = "Another popup is already open.";
            } else if (err.code === 'auth/popup-blocked') {
                errorMessage = "Popup was blocked by the browser. Please allow popups.";
            } else if (err.code === 'auth/network-request-failed') {
                errorMessage = "Network error. Please check your connection.";
            } else if (err.code === 'auth/configuration-not-found') {
                errorMessage = "Firebase configuration issue. Please check console.";
            } else if (err.message) {
                errorMessage = `Error: ${err.message}`; // Show actual error for debugging
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0B1121] p-4 relative overflow-hidden font-sans">
            {/* Premium Background Effects */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] left-[-20%] h-[800px] w-[800px] rounded-full bg-indigo-900/20 blur-[150px]" />
                <div className="absolute bottom-[-20%] right-[-20%] h-[800px] w-[800px] rounded-full bg-blue-900/20 blur-[150px]" />
                <div className="absolute inset-0 bg-[url('/grid-pattern.svg')] opacity-[0.03]" />
            </div>

            <div className="relative z-10 w-full max-w-md space-y-8 rounded-2xl border border-gray-800/80 bg-[#0F1629]/70 p-10 backdrop-blur-2xl shadow-2xl transition-all duration-500 hover:shadow-indigo-500/10 hover:border-gray-700">
                <div className="text-center">
                    <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 shadow-xl shadow-blue-500/20">
                        <span className="text-3xl">🛡️</span>
                    </div>
                    <h2 className="text-3xl font-bold tracking-tight text-white">
                        Welcome Back
                    </h2>
                    <p className="mt-3 text-sm text-gray-400">
                        Enter the secure gateway to access your <span className="text-white font-medium">CyberImpact</span> dashboard.
                    </p>
                </div>

                <div className="mt-8 space-y-6">
                    {error && (
                        <div className="rounded-lg bg-red-900/20 p-4 text-sm text-red-300 border border-red-900/50 flex items-center gap-2">
                            <span>⚠️</span> {error}
                        </div>
                    )}

                    <button
                        onClick={handleLogin}
                        disabled={loading}
                        className={`group relative flex w-full justify-center rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:shadow-blue-600/40 hover:scale-[1.02] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70`}
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/80 border-t-transparent" />
                                Connecting to secure server...
                            </span>
                        ) : (
                            <span className="flex items-center gap-3">
                                <svg className="h-5 w-5 opacity-90" viewBox="0 0 24 24">
                                    <path
                                        fill="currentColor"
                                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                    />
                                    <path
                                        fill="currentColor"
                                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                    />
                                    <path
                                        fill="currentColor"
                                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                    />
                                    <path
                                        fill="currentColor"
                                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                    />
                                </svg>
                                Continue with Google
                            </span>
                        )}
                    </button>

                    <div className="mt-8 text-center border-t border-gray-800/50 pt-6">
                        <p className="text-xs text-gray-500 uppercase tracking-widest">Secure Access Point</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
