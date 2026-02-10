"use client";
import React, { useState } from "react";
import axios from "axios";
import { useUser } from "@/contexts/UserContext";
import { API_ENDPOINTS } from "@/config/api";

interface FinancialUploadV2Props {
    onUploadSuccess?: (data: any) => void;
}

export default function FinancialUploadV2({ onUploadSuccess }: FinancialUploadV2Props) {
    const { userUid, idToken } = useUser();
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadResult, setUploadResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [documents, setDocuments] = useState<any[]>([]);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            const validExtensions = ['.pdf', '.doc', '.docx', '.txt', '.md'];
            const fileExt = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();

            if (!validExtensions.includes(fileExt)) {
                setError('Please select a valid .pdf, .doc, .docx, .txt, or .md file');
                setFile(null);
                return;
            }
            if (selectedFile.size > 10 * 1024 * 1024) {
                setError('File size must be less than 10MB');
                setFile(null);
                return;
            }
            setFile(selectedFile);
            setError(null);
            setUploadResult(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;
        setUploading(true);
        setError(null);
        setUploadResult(null);

        try {
            const formData = new FormData();
            formData.append('file', file);
            if (userUid) formData.append('uploader_id', userUid);

            const response = await axios.post(
                API_ENDPOINTS.uploadFinancialDoc,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data', 'Authorization': `Bearer ${idToken}` } }
            );

            setUploadResult(response.data);
            setFile(null);
            const fileInput = document.getElementById('financial-file-input') as HTMLInputElement;
            if (fileInput) fileInput.value = '';
            if (onUploadSuccess) onUploadSuccess(response.data);
            fetchDocuments();
        } catch (err: any) {
            setError(err?.response?.data?.detail || err.message || 'Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const fetchDocuments = async () => {
        try {
            const response = await axios.get(API_ENDPOINTS.listFinancialDocs, {
                headers: { 'Authorization': `Bearer ${idToken}` },
            });
            setDocuments(response.data.documents || []);
        } catch (err: any) {
            console.error('Failed to fetch documents:', err);
        } finally {
        }
    };

    const deleteDocument = async (docId: string) => {
        if (!confirm('Are you sure you want to delete this document?')) return;
        try {
            await axios.delete(API_ENDPOINTS.deleteDocument(docId), {
                headers: { 'Authorization': `Bearer ${idToken}` },
            });
            fetchDocuments();
        } catch (err: any) {
            console.error('Failed to delete document:', err);
        }
    };

    const downloadDocument = async (docId: string, filename: string) => {
        try {
            const response = await axios.get(API_ENDPOINTS.getDocument(docId), {
                headers: { 'Authorization': `Bearer ${idToken}` },
            });
            const dataStr = JSON.stringify(response.data, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            const url = window.URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `${filename.replace(/\.(pdf|docx?|xlsx)$/i, '')}_data.json`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err: any) {
            console.error('Failed to download document:', err);
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
    };

    React.useEffect(() => {
        fetchDocuments();
    }, []);

    return (
        <div className="space-y-8">
            {/* Upload Section */}
            <div className="p-8 rounded-3xl bg-[#1e2025] border border-[#2a2d33] shadow-xl">
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-white">Upload Financial Document</h3>
                        <p className="text-sm text-gray-500 mt-1">Supported formats: .pdf, .doc, .docx, .txt, .md</p>
                    </div>
                    <div className="p-3 bg-green-500/20 text-green-400 rounded-xl">
                        💰
                    </div>
                </div>

                <div className="border-2 border-dashed border-[#2a2d33] rounded-2xl p-8 text-center transition-colors hover:border-green-500/50 bg-[#15171b]">
                    <div className="mx-auto w-12 h-12 rounded-full bg-green-500/10 text-green-400 flex items-center justify-center text-xl mb-4">
                        📤
                    </div>
                    <label htmlFor="financial-file-input" className="cursor-pointer">
                        <span className="font-bold text-white hover:text-green-400 transition-colors">Click to upload</span>
                        <span className="text-gray-500"> or drag and drop</span>
                        <input
                            id="financial-file-input"
                            type="file"
                            accept=".pdf,.doc,.docx,.txt,.md"
                            onChange={handleFileChange}
                            className="hidden"
                        />
                    </label>
                    <p className="text-xs text-gray-600 mt-2">Maximum file size 10MB</p>

                    {file && (
                        <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20">
                            📄 {file.name} ({formatFileSize(file.size)})
                        </div>
                    )}
                </div>

                {error && (
                    <div className="mt-4 text-red-400 text-sm flex items-center gap-2 bg-red-500/10 p-3 rounded-lg border border-red-500/20">
                        ❌ {error}
                    </div>
                )}

                {uploadResult && (
                    <div className="mt-4 text-emerald-400 text-sm flex items-center gap-2 bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                        ✅ {uploadResult.message}
                    </div>
                )}

                <button
                    onClick={handleUpload}
                    disabled={!file || uploading}
                    className={`mt-6 w-full py-3.5 rounded-xl font-bold text-white transition-all shadow-lg
                        ${!file || uploading
                            ? 'bg-gray-700 text-gray-400 cursor-not-allowed'
                            : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:shadow-green-500/25 active:scale-[0.98]'}`}
                >
                    {uploading ? 'Processing...' : 'Upload Document'}
                </button>
            </div>

            {/* Documents List */}
            <div className="p-8 rounded-3xl bg-[#1e2025] border border-[#2a2d33]">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-bold text-white">Financial Files</h3>
                    <button onClick={fetchDocuments} className="text-sm text-gray-400 hover:text-white flex items-center gap-2">
                        🔄 Refresh
                    </button>
                </div>

                <div className="space-y-3">
                    {documents.length === 0 ? (
                        <div className="text-center py-10 text-gray-500">
                            <p>No documents uploaded yet.</p>
                        </div>
                    ) : (
                        documents.map((doc) => (
                            <div key={doc.id} className="flex items-center justify-between p-4 rounded-xl bg-[#15171b] border border-[#2a2d33] hover:border-gray-600 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-lg bg-green-500/10 text-green-400 flex items-center justify-center text-lg">
                                        📝
                                    </div>
                                    <div>
                                        <p className="font-bold text-gray-200">{doc.filename}</p>
                                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                            <span>{formatFileSize(doc.file_size)}</span>
                                            <span>•</span>
                                            <span>{new Date(doc.upload_date).toLocaleDateString()}</span>
                                            <span className="uppercase bg-[#1e2025] px-1 rounded">{doc.file_type}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={() => downloadDocument(doc.id, doc.filename)}
                                        className="p-2 rounded-lg bg-[#1e2025] text-gray-400 hover:text-blue-400 hover:bg-blue-500/10"
                                        title="Download"
                                    >
                                        📥
                                    </button>
                                    <button
                                        onClick={() => deleteDocument(doc.id)}
                                        className="p-2 rounded-lg bg-[#1e2025] text-gray-400 hover:text-red-400 hover:bg-red-500/10"
                                        title="Delete"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
