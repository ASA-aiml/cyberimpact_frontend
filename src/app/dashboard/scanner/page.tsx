"use client";
import React, { useState } from 'react';
import ScannerV2 from '@/components/v2/ScannerV2';
import ScanHistory from '@/components/v2/ScanHistory';

export default function ScannerPage() {
    const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
    const [loadedScanData, setLoadedScanData] = useState<any>(null);

    const handleLoadScan = (scanData: any) => {
        // Extract the scan results and financial analysis
        const results = scanData.scan_results?.results || {};
        const aiSummary = scanData.scan_results?.summary?.ai_summary || "";
        const financialAnalysis = scanData.financial_analysis || null;

        // Format the data to match what ScannerV2 expects
        const formattedData = {
            message: "Scan loaded from history",
            results: results,
            ai_summary: aiSummary,
            financial_analysis: financialAnalysis ? {
                summary: financialAnalysis.summary,
                vulnerabilities_processed: financialAnalysis.vulnerabilities_processed,
                assets_mapped: financialAnalysis.assets_mapped,
                risk_tickets_count: financialAnalysis.risk_tickets?.length || 0,
                top_risk_tickets: financialAnalysis.risk_tickets || []
            } : null
        };

        setLoadedScanData(formattedData);
        setActiveTab('new'); // Switch to new scan tab to show results
    };

    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white tracking-tight">Vulnerability Intelligence</h1>
                <p className="text-gray-500 mt-2">AI-driven vulnerability scanning with business context and financial impact analysis.</p>
            </div>

            {/* Tab Navigation */}
            <div className="flex gap-4 mb-6 border-b border-[#2a2d33]">
                <button
                    onClick={() => setActiveTab('new')}
                    className={`px-6 py-3 font-medium transition-all ${activeTab === 'new'
                        ? 'text-blue-400 border-b-2 border-blue-400'
                        : 'text-gray-400 hover:text-gray-300'
                        }`}
                >
                    🔍 New Scan
                </button>
                <button
                    onClick={() => setActiveTab('history')}
                    className={`px-6 py-3 font-medium transition-all ${activeTab === 'history'
                        ? 'text-blue-400 border-b-2 border-blue-400'
                        : 'text-gray-400 hover:text-gray-300'
                        }`}
                >
                    📚 History
                </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'new' ? (
                <ScannerV2 preloadedData={loadedScanData} />
            ) : (
                <ScanHistory key={activeTab} onLoadScan={handleLoadScan} />
            )}
        </div>
    );
}
