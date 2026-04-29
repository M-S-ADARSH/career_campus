import { useEffect, useState, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, Loader2 } from 'lucide-react';

import { Dashboard } from '../components/Dashboard';
import { Chat } from '../components/Chat';
import { InterviewPrep } from '../components/InterviewPrep';
import { exportToPDF } from '../utils/pdfExport';

export function Analysis() {
    const navigate = useNavigate();
    const location = useLocation();

    const { analysis, session_id, resume_text, jd_text } =
        location.state || {};

    const [isExporting, setIsExporting] = useState(false);

    /**
     * Redirect user back if analysis data is missing
     */
    useEffect(() => {
        if (!analysis) {
            navigate('/');
        }
    }, [analysis, navigate]);

    /**
     * Export analysis report as PDF
     */
    const handleExport = useCallback(async () => {
        if (!analysis || !session_id) return;

        try {
            setIsExporting(true);
            await exportToPDF(
                analysis,
                `Career-Report-${session_id.slice(0, 8)}.pdf`
            );
        } finally {
            setIsExporting(false);
        }
    }, [analysis, session_id]);

    if (!analysis) return null;

    return (
        <div
            id="analysis-report"
            className="max-w-7xl mx-auto pt-24 pb-12 space-y-8 animate-fade-in"
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <Link
                    to="/"
                    data-html2canvas-ignore
                    className="flex items-center space-x-2 text-slate-400 hover:text-white transition-colors"
                >
                    <ArrowLeft size={20} />
                    <span>Back to Upload</span>
                </Link>

                <div className="flex items-center space-x-4">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary-400 to-purple-400 bg-clip-text text-transparent">
                        Analysis Results
                    </h1>

                    <button
                        onClick={handleExport}
                        disabled={isExporting}
                        data-html2canvas-ignore
                        className="flex items-center space-x-2 rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition-colors hover:bg-slate-700 disabled:opacity-60"
                    >
                        {isExporting ? (
                            <Loader2 size={16} className="animate-spin" />
                        ) : (
                            <Download size={16} />
                        )}
                        <span>Export PDF</span>
                    </button>
                </div>
            </div>

            {/* Dashboard */}
            <Dashboard data={analysis} />

            {/* Interview Prep */}
            <div data-html2canvas-ignore>
                <InterviewPrep
                    resumeText={resume_text}
                    jdText={jd_text}
                />
            </div>

            {/* Chat */}
            <div data-html2canvas-ignore>
                <Chat sessionId={session_id} />
            </div>
        </div>
    );
}
