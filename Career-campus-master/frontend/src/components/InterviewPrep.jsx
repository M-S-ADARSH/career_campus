import { useState } from 'react';
import { api } from '../api';
import { MessageSquare, Loader2, Sparkles, User, Code, BrainCircuit, Download } from 'lucide-react';
import { exportInterviewToPDF } from '../utils/pdfExport';

export function InterviewPrep({ resumeText, jdText }) {
    const [questions, setQuestions] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleGenerate = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await api.generateInterview(resumeText, jdText);
            setQuestions(data.questions);
            exportInterviewToPDF(data.questions); // Auto-download
        } catch (err) {
            setError("Failed to generate questions. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadAgain = () => {
        if (questions) exportInterviewToPDF(questions);
    };

    return (
        <div className="space-y-6 animate-slide-up">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-100 flex items-center space-x-2">
                        <MessageSquare className="text-indigo-400" />
                        <span>Mock Interview</span>
                    </h2>
                    <p className="text-slate-400 text-sm mt-1">Generate a PDF with tailored interview questions.</p>
                </div>

                <div className="flex space-x-3">
                    {!questions && (
                        <button
                            onClick={handleGenerate}
                            disabled={loading}
                            className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-2 rounded-xl font-medium transition-all shadow-lg shadow-indigo-500/20 flex items-center space-x-2"
                        >
                            {loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                            <span>Generate & Download</span>
                        </button>
                    )}
                </div>
            </div>

            {error && (
                <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl text-red-400 text-sm">
                    {error}
                </div>
            )}

            {loading && !questions && (
                <div className="flex items-center justify-center py-12 text-slate-400 space-x-3">
                    <Loader2 className="animate-spin" size={24} />
                    <span>Generating 20 tailored interview questions...</span>
                </div>
            )}

            {questions && (
                <div className="glass-panel p-8 text-center space-y-4 border border-emerald-500/20 bg-emerald-500/5">
                    <div className="inline-flex items-center justify-center p-3 bg-emerald-500/20 text-emerald-400 rounded-full mb-2">
                        <Download size={32} />
                    </div>

                    <h3 className="text-xl font-bold text-white">Questions Downloaded!</h3>
                    <p className="text-slate-400 max-w-md mx-auto">
                        Your interview questions has been generated and saved as a PDF. Good luck with your preparation!
                    </p>

                    <div className="flex items-center justify-center space-x-4 pt-4">
                        <button
                            onClick={handleDownloadAgain}
                            className="text-slate-300 hover:text-white px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors flex items-center space-x-2 text-sm"
                        >
                            <Download size={16} />
                            <span>Download Again</span>
                        </button>

                        <button
                            onClick={handleGenerate}
                            disabled={loading}
                            className="text-indigo-400 hover:text-indigo-300 px-4 py-2 hover:bg-indigo-500/10 rounded-lg transition-colors flex items-center space-x-2 text-sm"
                        >
                            <Sparkles size={16} />
                            <span>Generate New Set</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
