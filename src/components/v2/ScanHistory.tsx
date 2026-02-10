"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useUser } from "@/contexts/UserContext";
import { API_URL } from "@/config/api";

interface ScanSummary {
    scan_id: string;
    repository_name: string;
    repository_url: string;
    scan_date: string;
    total_vulnerabilities: number;
    total_financial_exposure: number;
    severity_breakdown: {
        critical?: number;
        high?: number;
        medium?: number;
        low?: number;
    };
    status: string;
}

interface ScanHistoryProps {
    onLoadScan: (scanData: any) => void;
}

export default function ScanHistory({ onLoadScan }: ScanHistoryProps) {
    const { idToken } = useUser();
    const [scans, setScans] = useState<ScanSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [loadingScanId, setLoadingScanId] = useState<string | null>(null);

    useEffect(() => {
        fetchScanHistory();
    }, [idToken]);

    const fetchScanHistory = async () => {
        if (!idToken) {
            setLoading(false);
            return;
        }

        try {
            const response = await axios.get(`${API_URL}/api/scans/history`, {
                headers: { Authorization: `Bearer ${idToken}` }
            });
            setScans(response.data.scans || []);
            setError(null);
        } catch (err: any) {
            console.error("Failed to fetch scan history:", err);
            setError(err?.response?.data?.detail || "Failed to load scan history");
        } finally {
            setLoading(false);
        }
    };

    const loadScan = async (scanId: string) => {
        setLoadingScanId(scanId);
        try {
            const response = await axios.get(`${API_URL}/api/scans/${scanId}`, {
                headers: { Authorization: `Bearer ${idToken}` }
            });

            // Pass the complete scan data to parent component
            onLoadScan(response.data);
        } catch (err: any) {
            console.error("Failed to load scan:", err);
            setError(err?.response?.data?.detail || "Failed to load scan");
        } finally {
            setLoadingScanId(null);
        }
    };

    const deleteScan = async (scanId: string) => {
        if (!confirm("Are you sure you want to delete this scan?")) {
            return;
        }

        try {
            await axios.delete(`${API_URL}/api/scans/${scanId}`, {
                headers: { Authorization: `Bearer ${idToken}` }
            });

            // Remove from local state
            setScans(scans.filter(s => s.scan_id !== scanId));
        } catch (err: any) {
            console.error("Failed to delete scan:", err);
            setError(err?.response?.data?.detail || "Failed to delete scan");
        }
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatCurrency = (amount: number) => {
        if (amount >= 1000000) {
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

    if (error && scans.length === 0) {
        return (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6">
                <p className="text-red-400">{error}</p>
            </div>
        );
    }

    if (scans.length === 0) {
        return (
            <div className="bg-[#1e2025] border border-[#2a2d33] rounded-xl p-12 text-center">
                <div className="text-6xl mb-4">📊</div>
                <h3 className="text-xl font-bold text-white mb-2">No Scan History</h3>
                <p className="text-gray-400">Run your first security scan to see results here.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-white">Scan History</h2>
                <button
                    onClick={fetchScanHistory}
                    className="px-4 py-2 bg-[#1e2025] hover:bg-[#25282e] text-gray-300 rounded-lg transition-colors text-sm"
                >
                    🔄 Refresh
                </button>
            </div>

            {error && (
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-4">
                    <p className="text-yellow-400 text-sm">{error}</p>
                </div>
            )}

            <div className="grid gap-4">
                {scans.map((scan) => (
                    <div
                        key={scan.scan_id}
                        className="bg-[#1e2025] border border-[#2a2d33] rounded-xl p-6 hover:border-blue-500/30 transition-all"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-lg font-bold text-white">
                                        {scan.repository_name}
                                    </h3>
                                    <span className="px-2 py-1 bg-green-500/10 text-green-400 text-xs rounded-full">
                                        {scan.status}
                                    </span>
                                </div>

                                <p className="text-sm text-gray-400 mb-4">
                                    {formatDate(scan.scan_date)}
                                </p>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Vulnerabilities</p>
                                        <p className="text-xl font-bold text-white">
                                            {scan.total_vulnerabilities}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Financial Exposure</p>
                                        <p className="text-xl font-bold text-orange-400">
                                            {formatCurrency(scan.total_financial_exposure)}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Critical</p>
                                        <p className="text-xl font-bold text-red-400">
                                            {scan.severity_breakdown.critical || 0}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">High</p>
                                        <p className="text-xl font-bold text-orange-400">
                                            {scan.severity_breakdown.high || 0}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-2 ml-4">
                                <button
                                    onClick={() => loadScan(scan.scan_id)}
                                    disabled={loadingScanId === scan.scan_id}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
                                >
                                    {loadingScanId === scan.scan_id ? "Loading..." : "📂 Load"}
                                </button>
                                <button
                                    onClick={() => deleteScan(scan.scan_id)}
                                    className="px-4 py-2 bg-red-600/10 hover:bg-red-600/20 text-red-400 rounded-lg transition-colors text-sm"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
