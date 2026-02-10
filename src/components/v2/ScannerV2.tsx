"use client";
import React, { useState, useEffect } from "react";
import axios from "axios";
import { useUser } from "@/contexts/UserContext";
import { API_ENDPOINTS } from "@/config/api";
import StatCard from "./StatCard";

interface ScannerV2Props {
    preloadedData?: any;
}

export default function ScannerV2({ preloadedData }: ScannerV2Props) {
    const { idToken } = useUser();
    const [repoUrl, setRepoUrl] = useState("");
    const [analyzing, setAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const [selectedTools, setSelectedTools] = useState<string[]>([]);
    const [runningCheck, setRunningCheck] = useState(false);
    const [checkResult, setCheckResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    // Handle preloaded data from history
    useEffect(() => {
        if (preloadedData) {
            setCheckResult(preloadedData);
            setError(null);
        }
    }, [preloadedData]);


    const analyzeRepo = async () => {
        setAnalyzing(true);
        setAnalysisResult(null);
        setCheckResult(null);
        setError(null);

        if (!idToken) {
            setError("Please sign in to analyze repositories.");
            setAnalyzing(false);
            return;
        }

        try {
            const resp = await axios.post(
                API_ENDPOINTS.scanAnalyze,
                { repo_url: repoUrl },
                { headers: { Authorization: `Bearer ${idToken}` } }
            );
            setAnalysisResult(resp.data);
            setSelectedTools(resp.data.suggested_tools || []);
        } catch (err: any) {
            console.error(err);
            setError(err?.response?.data?.detail || err.message);
        } finally {
            setAnalyzing(false);
        }
    };

    const runSecurityCheck = async () => {
        if (!selectedTools.length) {
            setError("Please select at least one tool to run.");
            return;
        }

        setRunningCheck(true);
        setCheckResult(null);
        setError(null);

        if (!idToken) {
            setError("Please sign in to run security checks.");
            setRunningCheck(false);
            return;
        }

        console.log("Starting security check with session:", analysisResult?.session_id);
        console.log("Selected tools:", selectedTools);

        try {
            if (!analysisResult?.session_id) {
                throw new Error("Session ID is missing. Please re-analyze the repository.");
            }

            const payload = {
                session_id: analysisResult.session_id,
                selected_tools: selectedTools
            };
            console.log("Sending payload:", payload);

            const resp = await axios.post(
                API_ENDPOINTS.scanExecute,
                payload,
                { headers: { Authorization: `Bearer ${idToken}` } }
            );

            console.log("Response received:", resp.data);
            setCheckResult(resp.data);
        } catch (err: any) {
            console.error("Security check failed:", err);
            const errorMessage = err?.response?.data?.detail || err.message || "An unexpected error occurred.";
            setError(errorMessage);
        } finally {
            setRunningCheck(false);
        }
    };

    const toggleTool = (tool: string) => {
        if (selectedTools.includes(tool)) {
            setSelectedTools(selectedTools.filter(t => t !== tool));
        } else {
            setSelectedTools([...selectedTools, tool]);
        }
    };

    return (
        <div className="space-y-8 max-w-[1600px] mx-auto">
            {/* Header / Input Section */}
            <div className="p-8 rounded-3xl bg-[#1e2025] border border-[#2a2d33] shadow-xl">
                <h2 className="text-2xl font-bold text-white mb-6">Create New Scan</h2>

                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <span className="text-gray-500">🔗</span>
                        </div>
                        <input
                            type="text"
                            value={repoUrl}
                            onChange={(e) => setRepoUrl(e.target.value)}
                            placeholder="https://github.com/username/repository"
                            className="w-full bg-[#15171b] text-white border border-[#2a2d33] rounded-xl pl-11 pr-4 py-3.5 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all"
                        />
                    </div>
                    <button
                        onClick={analyzeRepo}
                        disabled={analyzing || !repoUrl}
                        className={`px-8 py-3.5 rounded-xl font-bold text-white transition-all transform active:scale-95 shadow-lg
                            ${analyzing || !repoUrl
                                ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-blue-500/25'
                            }`}
                    >
                        {analyzing ? (
                            <span className="flex items-center gap-2">
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Analyzing...
                            </span>
                        ) : 'Start Analysis'}
                    </button>
                </div>

                {error && (
                    <div className="mt-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center gap-3">
                        <span>⚠️</span> {error}
                    </div>
                )}
            </div>

            {/* Analysis Results / Tool Selection */}
            {analysisResult && (
                <div className="grid lg:grid-cols-3 gap-8 animate-fade-in-up">
                    <div className="lg:col-span-2 space-y-6">
                        <div className="p-8 rounded-3xl bg-[#1e2025] border border-[#2a2d33]">
                            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 text-sm">🛠️</span>
                                Select Security Tools
                            </h3>

                            <div className="grid sm:grid-cols-2 gap-4">
                                {selectedTools.concat(analysisResult.suggested_tools || []).filter((v, i, a) => a.indexOf(v) === i).map((tool) => (
                                    <label
                                        key={tool}
                                        className={`relative flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all hover:bg-[#25282e]
                                            ${selectedTools.includes(tool)
                                                ? 'border-blue-500 bg-blue-500/5'
                                                : 'border-[#2a2d33] bg-[#15171b]'}`}
                                    >
                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                                            ${selectedTools.includes(tool) ? 'border-blue-500 bg-blue-500' : 'border-gray-600'}`}>
                                            {selectedTools.includes(tool) && <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                        </div>
                                        <input
                                            type="checkbox"
                                            className="hidden"
                                            checked={selectedTools.includes(tool)}
                                            onChange={() => toggleTool(tool)}
                                        />
                                        <span className="font-medium text-gray-200 capitalize">{tool.replace(/_/g, ' ')}</span>
                                    </label>
                                ))}
                            </div>

                            <button
                                onClick={runSecurityCheck}
                                disabled={runningCheck || selectedTools.length === 0}
                                className={`mt-8 w-full py-4 rounded-xl font-bold text-lg transition-all shadow-lg
                                    ${runningCheck
                                        ? 'bg-gray-700 text-gray-400 cursor-wait'
                                        : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:shadow-emerald-500/25 active:scale-[0.98]'}`}
                            >
                                {runningCheck ? 'Running Comprehensive Scan...' : 'Execute Security Scan'}
                            </button>
                        </div>
                    </div>

                    <div className="space-y-6">
                        <StatCard
                            title="Repository Status"
                            value="Analyzed"
                            subValue={analysisResult.session_id}
                            variant="purple"
                            icon={<span className="text-xl">✅</span>}
                        />
                        <div className="p-6 rounded-3xl bg-[#1e2025] border border-[#2a2d33]">
                            <h4 className="font-bold text-gray-400 text-sm uppercase tracking-wider mb-4">Scan Session Info</h4>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs text-gray-500">Session ID</p>
                                    <p className="font-mono text-sm text-white bg-[#15171b] p-2 rounded-lg border border-[#2a2d33] mt-1 break-all">
                                        {analysisResult.session_id}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-500">Expires At</p>
                                    <p className="text-sm text-white mt-1">
                                        {new Date(analysisResult.session_expires_at).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Final Report */}
            {checkResult && (
                <div className="space-y-8 animate-fade-in-up">
                    <div className="flex items-center justify-between">
                        <h2 className="text-3xl font-bold text-white">Scan Results</h2>
                        {checkResult.report_url && (
                            <a
                                href={API_ENDPOINTS.getReport(checkResult.report_url)}
                                download
                                className="px-6 py-2.5 rounded-xl bg-[#25282e] border border-[#2a2d33] text-blue-400 font-medium hover:bg-[#2e3138] transition-colors flex items-center gap-2"
                            >
                                <span>📄</span> Download Report
                            </a>
                        )}
                    </div>

                    {!checkResult.financial_analysis && (
                        <div className="p-6 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-200">
                            <h3 className="font-bold mb-2">⚠️ Financial Analysis Unavailable</h3>
                            <p>The security scan completed, but financial impact could not be calculated. This might be due to an issue with the backend analysis service.</p>
                            <div className="mt-4 p-4 bg-black/30 rounded-lg font-mono text-xs text-gray-400 overflow-auto max-h-40">
                                {JSON.stringify(checkResult, null, 2)}
                            </div>
                        </div>
                    )}

                    {/* Financial Summary Cards */}
                    {checkResult.financial_analysis && (
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                            <StatCard
                                title="Total Exposure"
                                value={`$${(checkResult.financial_analysis.summary.total_financial_exposure / 1000000).toFixed(2)}M`}
                                variant="pink"
                                trend="Critical"
                                trendUp={false}
                                icon={<span className="text-xl">💰</span>}
                            />
                            <StatCard
                                title="Est. Fix Cost"
                                value={`$${(checkResult.financial_analysis.summary.total_fix_cost / 1000).toFixed(0)}K`}
                                variant="blue"
                                icon={<span className="text-xl">🛠️</span>}
                            />
                            <StatCard
                                title="Avg ROSI"
                                value={`${(checkResult.financial_analysis?.summary?.average_rosi || 0).toFixed(0)}%`}
                                variant="cyan"
                                trend="Positive"
                                trendUp={true}
                                icon={<span className="text-xl">📈</span>}
                            />
                            <StatCard
                                title="Risk Tickets"
                                value={checkResult.financial_analysis.risk_tickets_count}
                                variant="purple"
                                icon={<span className="text-xl">🎫</span>}
                            />
                        </div>
                    )}

                    {/* Risk Tickets */}
                    {checkResult.financial_analysis?.top_risk_tickets?.map((ticket: any, index: number) => (
                        <div key={index} className="p-8 rounded-3xl bg-[#1e2025] border border-[#2a2d33] relative overflow-hidden group hover:border-[#3a3d45] transition-colors">
                            <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-red-500 to-pink-600" />

                            <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-6 mb-8">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border 
                                            ${ticket.severity.toUpperCase() === 'CRITICAL' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
                                                ticket.severity.toUpperCase() === 'HIGH' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                                    ticket.severity.toUpperCase() === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' :
                                                        'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                            }`}>
                                            {ticket.severity} Risk
                                        </span>
                                        {/* SSVC Badge */}
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border
                                            ${ticket.severity.toUpperCase() === 'CRITICAL' ? 'bg-red-600/20 text-red-300 border-red-500/40' : // ACT
                                                ticket.severity.toUpperCase() === 'HIGH' ? 'bg-orange-600/20 text-orange-300 border-orange-500/40' : // ATTEND
                                                    'bg-blue-600/20 text-blue-300 border-blue-500/40' // TRACK
                                            }`}>
                                            SSVC: {ticket.severity.toUpperCase() === 'CRITICAL' ? 'ACT' : ticket.severity.toUpperCase() === 'HIGH' ? 'ATTEND' : 'TRACK'}
                                        </span>
                                        <span className="text-gray-500 text-sm">Ticket #{ticket.ticket_number}</span>
                                    </div>
                                    <h3 className="text-xl font-bold text-white mt-2 flex items-center gap-2">
                                        {ticket.severity_emoji} {ticket.asset_name}
                                    </h3>
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-gray-500">Financial Impact</p>
                                    <p className="text-3xl font-bold text-white">${ticket.financial_exposure.total.toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="grid lg:grid-cols-2 gap-8">
                                <div className="space-y-6">
                                    <div>
                                        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Executive Summary</h4>
                                        <p className="text-gray-300 leading-relaxed bg-[#15171b] p-4 rounded-xl border border-[#2a2d33]">
                                            {ticket.executive_summary}
                                        </p>
                                    </div>

                                    <div className="bg-blue-500/5 rounded-xl p-5 border border-blue-500/10">
                                        <h4 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-3">Recommendation</h4>
                                        <p className="text-gray-300 text-sm">{ticket.rosi.recommendation}</p>
                                    </div>
                                </div>

                                <div className="bg-[#15171b] rounded-xl p-6 border border-[#2a2d33] space-y-4">
                                    <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-b border-[#2a2d33] pb-2">Financial Breakdown</h4>

                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-400">Direct Loss</span>
                                        <span className="font-mono text-white">${ticket.financial_exposure.direct_loss.toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between items-center text-sm">
                                        <span className="text-gray-400">Indirect Loss</span>
                                        <span className="font-mono text-white">${ticket.financial_exposure.indirect_loss.toLocaleString()}</span>
                                    </div>
                                    {ticket.financial_exposure.breach_penalty > 0 && (
                                        <div className="flex justify-between items-center text-sm text-red-300">
                                            <span>Breach Penalty</span>
                                            <span className="font-mono">${ticket.financial_exposure.breach_penalty.toLocaleString()}</span>
                                        </div>
                                    )}

                                    <div className="pt-4 mt-2 border-t border-[#2a2d33] flex justify-between items-center">
                                        <span className="font-bold text-white">Net Benefit</span>
                                        <span className="font-bold text-emerald-400 font-mono text-lg">+${ticket.rosi.net_benefit.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
