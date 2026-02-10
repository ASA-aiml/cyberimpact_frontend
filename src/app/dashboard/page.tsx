"use client";
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useUser } from '@/contexts/UserContext';
import { API_URL } from '@/config/api';
import StatCard from '@/components/v2/StatCard';
import AreaChart from '@/components/v2/AreaChart';

interface DashboardMetrics {
    company_name: string;
    annual_revenue: number;
    expected_annual_loss: number;
    security_budget: number;
    revenue_at_risk: number;
    total_assets: number;
    critical_assets: number;
    total_scans: number;
    latest_scan: {
        date: string;
        repository_name: string;
        vulnerabilities: number;
        financial_exposure: number;
    } | null;
    risk_score: number;
    vulnerability_trend: Array<{ date: string; count: number }>;
    exposure_trend: Array<{ date: string; amount: number }>;
}

export default function DashboardOverview() {
    const { idToken } = useUser();
    const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        fetchDashboardMetrics();
    }, [idToken]);

    const fetchDashboardMetrics = async () => {
        if (!idToken) {
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(`${API_URL}/api/dashboard/metrics`, {
                headers: { Authorization: `Bearer ${idToken}` }
            });
            setMetrics(response.data);
            setError(null);
        } catch (err: any) {
            console.error("Failed to fetch dashboard metrics:", err);
            setError(err?.response?.data?.detail || "Failed to load dashboard metrics");
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        if (amount >= 1000000000) {
            return `$${(amount / 1000000000).toFixed(1)}B`;
        } else if (amount >= 1000000) {
            return `$${(amount / 1000000).toFixed(1)}M`;
        } else if (amount >= 1000) {
            return `$${(amount / 1000).toFixed(0)}K`;
        }
        return `$${amount.toFixed(0)}`;
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (error || !metrics) {
        return (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
                <p className="text-red-400">{error || "Failed to load dashboard"}</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto animate-fade-in-up">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">Executive Dashboard - {metrics.company_name}</h1>
                    <p className="text-gray-500 mt-2">Real-time financial risk assessment and vulnerability intelligence.</p>
                </div>
                <div className="flex items-center gap-3 bg-[#1e2025] px-4 py-2 rounded-xl border border-[#2a2d33]">
                    <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-sm font-medium text-emerald-400">System Secure</span>
                </div>
            </header>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Expected Annual Loss"
                    value={formatCurrency(metrics.expected_annual_loss)}
                    subValue="Total financial exposure"
                    trend="12%"
                    trendUp={false}
                    variant="pink"
                    icon={<span className="text-xl">💰</span>}
                />
                <StatCard
                    title="Combined Risk Score"
                    value={metrics.risk_score.toFixed(1)}
                    subValue="Out of 10.0 scale"
                    trend="0.4"
                    trendUp={false}
                    variant="blue"
                    icon={<span className="text-xl">🛡️</span>}
                />
                <StatCard
                    title="Total Scans"
                    value={metrics.total_scans.toString()}
                    subValue={metrics.latest_scan ? `Latest: ${metrics.latest_scan.repository_name}` : "No scans yet"}
                    trend={metrics.latest_scan ? metrics.latest_scan.vulnerabilities.toString() : "0"}
                    trendUp={true}
                    variant="purple"
                    icon={<span className="text-xl">📊</span>}
                />
                <StatCard
                    title="Revenue at Risk"
                    value={formatCurrency(metrics.revenue_at_risk)}
                    subValue="Annual Revenue (Protected)"
                    trend="0%"
                    trendUp={true}
                    variant="cyan"
                    icon={<span className="text-xl">⚡</span>}
                />
            </div>

            {/* SSVC Priorities & Financial Impact */}
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {/* SSVC Priorities */}
                <div className="rounded-3xl bg-[#1e2025] border border-[#2a2d33] p-8 shadow-xl lg:col-span-2">
                    <div className="flex items-center justify-between mb-8">
                        <div>
                            <h3 className="text-xl font-bold text-white">SSVC Priorities</h3>
                            <p className="text-sm text-gray-500 mt-1">Stakeholder-Specific Vulnerability Categorization</p>
                        </div>
                        <div className="flex gap-2">
                            <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-400 text-xs font-bold border border-red-500/20">ACT</span>
                            <span className="px-3 py-1 rounded-full bg-orange-500/10 text-orange-400 text-xs font-bold border border-orange-500/20">ATTEND</span>
                            <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 text-xs font-bold border border-blue-500/20">TRACK</span>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {/* Act */}
                        <div className="bg-[#15171b] rounded-2xl p-5 border-l-4 border-red-500 relative overflow-hidden group hover:bg-[#1a1d23] transition-colors">
                            <div className="flex justify-between items-center relative z-10">
                                <div>
                                    <h4 className="text-base font-bold text-white flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                                        Immediate Action Required
                                    </h4>
                                    <p className="text-sm text-gray-500 mt-1">Critical vulnerabilities affecting payment gateway.</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider">Potential Loss</p>
                                    <p className="text-xl font-bold text-red-400">$1.2M</p>
                                </div>
                            </div>
                            <div className="mt-4 flex gap-2">
                                <span className="text-xs bg-red-500/10 text-red-300 px-2 py-1 rounded border border-red-500/20">SQL Injection</span>
                                <span className="text-xs bg-red-500/10 text-red-300 px-2 py-1 rounded border border-red-500/20">RCE</span>
                            </div>
                        </div>

                        {/* Attend */}
                        <div className="bg-[#15171b] rounded-2xl p-5 border-l-4 border-orange-500 relative overflow-hidden group hover:bg-[#1a1d23] transition-colors">
                            <div className="flex justify-between items-center relative z-10">
                                <div>
                                    <h4 className="text-base font-bold text-white">Scheduled Attention</h4>
                                    <p className="text-sm text-gray-500 mt-1">High severity issues in internal dashboard.</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider">Potential Loss</p>
                                    <p className="text-xl font-bold text-orange-400">$850K</p>
                                </div>
                            </div>
                        </div>

                        {/* Track */}
                        <div className="bg-[#15171b] rounded-2xl p-5 border-l-4 border-blue-500 relative overflow-hidden group hover:bg-[#1a1d23] transition-colors">
                            <div className="flex justify-between items-center relative z-10">
                                <div>
                                    <h4 className="text-base font-bold text-white">Monitoring</h4>
                                    <p className="text-sm text-gray-500 mt-1">Low risk anomalies in logging service.</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-400 uppercase tracking-wider">Potential Loss</p>
                                    <p className="text-xl font-bold text-blue-400">$350K</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Direct vs Indirect Loss */}
                <div className="rounded-3xl bg-[#1e2025] border border-[#2a2d33] p-8 shadow-xl flex flex-col">
                    <h3 className="text-xl font-bold text-white mb-6">Financial Impact Breakdown</h3>

                    <div className="relative h-64 w-full mb-6">
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <p className="text-3xl font-bold text-white">{formatCurrency(metrics.expected_annual_loss)}</p>
                                <p className="text-sm text-gray-500">Total EAL</p>
                            </div>
                        </div>
                        <svg viewBox="0 0 100 100" className="transform -rotate-90 w-full h-full">
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#2a2d33" strokeWidth="10" />
                            {/* Indirect (96%) */}
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#6366f1" strokeWidth="10" strokeDasharray="251.2" strokeDashoffset="10" strokeLinecap="round" />
                            {/* Direct (4%) - small segment */}
                            <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f43f5e" strokeWidth="10" strokeDasharray="251.2" strokeDashoffset="240" strokeLinecap="round" />
                        </svg>
                    </div>

                    <div className="space-y-4 mt-auto">
                        <div className="flex justify-between items-center p-3 rounded-xl bg-[#15171b] border border-[#2a2d33]">
                            <div className="flex items-center gap-3">
                                <span className="w-3 h-3 rounded-full bg-indigo-500 shadow-lg shadow-indigo-500/50"></span>
                                <span className="text-sm font-medium text-gray-300">Indirect Loss (96%)</span>
                            </div>
                            <span className="font-bold text-indigo-400">{formatCurrency(metrics.expected_annual_loss * 0.96)}</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-xl bg-[#15171b] border border-[#2a2d33]">
                            <div className="flex items-center gap-3">
                                <span className="w-3 h-3 rounded-full bg-rose-500 shadow-lg shadow-rose-500/50"></span>
                                <span className="text-sm font-medium text-gray-300">Direct Loss (4%)</span>
                            </div>
                            <span className="font-bold text-rose-400">{formatCurrency(metrics.expected_annual_loss * 0.04)}</span>
                        </div>
                        <p className="text-xs text-gray-500 text-center mt-2">
                            Indirect costs include reputation damage, customer churn, and market value impact.
                        </p>
                    </div>
                </div>
            </div>

            {/* Risk Trend Chart */}
            {/* <div className="rounded-3xl bg-[#1e2025] border border-[#2a2d33] p-8 shadow-xl">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h3 className="text-xl font-bold text-white">Vulnerability Trend</h3>
                        <p className="text-sm text-gray-500 mt-1">Vulnerability count over recent scans</p>
                    </div>
                    <div className="px-3 py-1 bg-[#15171b] border border-[#2a2d33] text-gray-300 text-sm rounded-lg">
                        Last {metrics.vulnerability_trend.length} Scans
                    </div>
                </div>

                <div className="h-[300px] w-full bg-[#15171b] rounded-2xl border border-[#2a2d33] p-4 relative overflow-hidden">
                    {metrics.vulnerability_trend.length > 0 ? (
                        <AreaChart
                            data={metrics.vulnerability_trend.map(d => d.count)}
                            width="100%"
                            height={300}
                            color="#8b5cf6"
                            gradientFrom="#8b5cf6"
                            gradientTo="#6366f1"
                            label="Latest Count"
                            value={metrics.latest_scan ? metrics.latest_scan.vulnerabilities.toString() : "0"}
                        />
                    ) : (
                        <div className="flex items-center justify-center h-full">
                            <p className="text-gray-500">No scan data available. Run your first scan to see trends.</p>
                        </div>
                    )}
                </div>
            </div> */}
        </div>
    );
}
