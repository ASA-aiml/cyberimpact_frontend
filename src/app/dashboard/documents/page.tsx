"use client";
import React, { useState } from 'react';
import AssetUploadV2 from '@/components/v2/AssetUploadV2';
import FinancialUploadV2 from '@/components/v2/FinancialUploadV2';

export default function DocumentsPage() {
    const [activeTab, setActiveTab] = useState<'assets' | 'financial'>('assets');

    return (
        <div className="max-w-[1600px] mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white tracking-tight">Data Ingestion</h1>
                <p className="text-gray-500 mt-2">Upload and manage source data for the CyberFinRisk model.</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-4 mb-8">
                <button
                    onClick={() => setActiveTab('assets')}
                    className={`px-6 py-3 rounded-xl font-bold text-sm transition-all
                        ${activeTab === 'assets'
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                            : 'bg-[#1e2025] text-gray-400 hover:text-white hover:bg-[#25282e]'}`}
                >
                    📊 Asset Inventory
                </button>
                <button
                    onClick={() => setActiveTab('financial')}
                    className={`px-6 py-3 rounded-xl font-bold text-sm transition-all
                        ${activeTab === 'financial'
                            ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg shadow-green-500/20'
                            : 'bg-[#1e2025] text-gray-400 hover:text-white hover:bg-[#25282e]'}`}
                >
                    💰 Financial Documents
                </button>
            </div>

            {/* Content using V2 Components */}
            <div className="animate-fade-in-up">
                {activeTab === 'assets' ? <AssetUploadV2 /> : <FinancialUploadV2 />}
            </div>
        </div>
    );
}
