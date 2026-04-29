import { useState } from 'react';
import { Upload, FileText, ArrowRight, Loader2, Check } from 'lucide-react';
import { api } from '../api';

export function UploadSection({ onAnalysisComplete }) {
    const [file, setFile] = useState(null);
    const [resumeText, setResumeText] = useState('');
    const [jdText, setJdText] = useState('');
    const [inputMode, setInputMode] = useState('upload'); // 'upload' or 'paste'
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
        }
    };

    const handleAnalyze = async () => {
        if ((!file && inputMode === 'upload') || (!resumeText && inputMode === 'paste') || !jdText) {
            setError("Please provide both a resume and a job description.");
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            let result;
            if (inputMode === 'upload') {
                result = await api.analyze(file, jdText, false);
            } else {
                result = await api.analyze(resumeText, jdText, true);
            }
            onAnalysisComplete(result);
        } catch (err) {
            setError(`Analysis failed: ${err.message}. ${err.response ? JSON.stringify(err.response.data) : ''}`);
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 animate-slide-up">
            {/* Resume Input Section */}
            <div className="glass-panel p-6 md:p-8 space-y-6 flex flex-col h-full border-t border-white/5">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-4">
                        <div className="p-3 bg-indigo-500/10 rounded-xl text-indigo-400">
                            {inputMode === 'upload' ? <Upload size={24} /> : <FileText size={24} />}
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-slate-100">Resume</h2>
                            <div className="flex text-sm space-x-3 mt-1">
                                <button
                                    onClick={() => setInputMode('upload')}
                                    className={`${inputMode === 'upload' ? 'text-indigo-400 font-medium' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    Upload File
                                </button>
                                <span className="text-slate-700">|</span>
                                <button
                                    onClick={() => setInputMode('paste')}
                                    className={`${inputMode === 'paste' ? 'text-indigo-400 font-medium' : 'text-slate-500 hover:text-slate-300'}`}
                                >
                                    Paste Text
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex-1 flex flex-col">
                    {inputMode === 'upload' ? (
                        <label
                            htmlFor="resume-upload"
                            className={`
                                relative flex-1 border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 flex flex-col items-center justify-center gap-4 group
                                ${file ? 'border-indigo-500/50 bg-indigo-500/5' : 'border-slate-700 hover:border-indigo-400/50 hover:bg-slate-800/50'}
                            `}
                        >
                            <input
                                type="file"
                                accept=".pdf,.docx,.txt"
                                onChange={handleFileChange}
                                className="hidden"
                                id="resume-upload"
                            />

                            <div className={`
                                w-20 h-20 rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110
                                ${file ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/25' : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-indigo-400'}
                            `}>
                                {file ? <Check size={32} /> : <Upload size={32} />}
                            </div>

                            <div className="space-y-1">
                                <p className={`font-medium text-lg ${file ? 'text-indigo-300' : 'text-slate-300'}`}>
                                    {file ? file.name : "Drop resume here"}
                                </p>
                                {!file && <p className="text-slate-500 text-sm">or click to browse</p>}
                            </div>
                        </label>
                    ) : (
                        <textarea
                            value={resumeText}
                            onChange={(e) => setResumeText(e.target.value)}
                            placeholder="Paste your resume content here..."
                            className="flex-1 w-full bg-slate-900/50 border border-slate-700 rounded-xl p-6 text-slate-200 cursor-text focus:outline-none focus:border-indigo-500/50 focus:bg-slate-900/80 transition-all resize-none leading-relaxed placeholder-slate-600 font-mono text-sm"
                        />
                    )}
                </div>
            </div>

            {/* JD Input */}
            <div className="glass-panel p-6 md:p-8 space-y-6 flex flex-col h-full border-t border-white/5">
                <div className="flex items-center space-x-4 mb-2">
                    <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400">
                        <FileText size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-semibold text-slate-100">Job Description</h2>
                        <p className="text-slate-400 text-sm">Paste the requirements below</p>
                    </div>
                </div>

                <textarea
                    value={jdText}
                    onChange={(e) => setJdText(e.target.value)}
                    placeholder="e.g. 'Looking for a Senior Python Developer with experience in FastAPI...'"
                    className="flex-1 w-full bg-slate-900/50 border border-slate-700 rounded-xl p-6 text-slate-200 cursor-text focus:outline-none focus:border-purple-500/50 focus:bg-slate-900/80 transition-all resize-none leading-relaxed placeholder-slate-600"
                />
            </div>

            {/* Action Area */}
            <div className="md:col-span-2 flex flex-col items-center space-y-6 pt-4">
                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-xl flex items-center space-x-3 w-full max-w-2xl animate-fade-in">
                        <div className="w-2 h-2 rounded-full bg-red-500" />
                        <p>{error}</p>
                    </div>
                )}

                <button
                    onClick={handleAnalyze}
                    disabled={isLoading || (!file && inputMode === 'upload') || (!resumeText && inputMode === 'paste') || !jdText}
                    className={`
                        w-full md:w-auto min-w-[300px] px-8 py-5 text-lg font-semibold rounded-2xl flex items-center justify-center space-x-3 transition-all duration-300
                        ${isLoading || (!file && inputMode === 'upload') || (!resumeText && inputMode === 'paste') || !jdText
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed opacity-50'
                            : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/30 hover:-translate-y-1'
                        }
                    `}
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="animate-spin" />
                            <span>Analyzing Profile...</span>
                        </>
                    ) : (
                        <>
                            <span>Analyze Match</span>
                            <ArrowRight size={22} className={isLoading || (!file && !resumeText) || !jdText ? '' : 'group-hover:translate-x-1 transition-transform'} />
                        </>
                    )}
                </button>
            </div>
        </div >
    );
}
