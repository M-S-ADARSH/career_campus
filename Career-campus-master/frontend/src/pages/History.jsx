import { useState, useEffect } from 'react';
import { api } from '../api';
import { Link } from 'react-router-dom';
import { Calendar, FileText, ArrowLeft, Loader2, Search } from 'lucide-react';

export function History() {
    const [history, setHistory] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            const data = await api.getHistory();
            setHistory(data);
        } catch (err) {
            setError("Failed to load history.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
                <Loader2 className="animate-spin mr-2" /> Loading history...
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8 font-sans">
            <div className="max-w-7xl mx-auto space-y-8">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link to="/" className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors text-slate-400 hover:text-white">
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="text-3xl font-bold">Analysis History</h1>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-500/10 text-red-400 p-4 rounded-lg">
                        {error}
                    </div>
                )}

                {history.length === 0 ? (
                    <div className="text-center py-20 text-slate-500">
                        <Search size={48} className="mx-auto mb-4 opacity-20" />
                        <p className="text-xl">No past analyses found.</p>
                        <Link to="/" className="text-primary-400 hover:underline mt-2 inline-block">Start a new analysis</Link>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {history.map((item) => (
                            <div key={item.id} className="glass-panel p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-white/20 transition-colors">
                                <div className="space-y-2">
                                    <div className="flex items-center space-x-3 text-sm text-slate-400">
                                        <Calendar size={14} />
                                        <span>{new Date(item.created_at).toLocaleDateString()}</span>
                                        <span>•</span>
                                        <span>{new Date(item.created_at).toLocaleTimeString()}</span>
                                    </div>
                                    <p className="text-slate-300 line-clamp-2 md:line-clamp-1 max-w-3xl">{item.summary}</p>
                                </div>

                                <div className="flex items-center space-x-6">
                                    <div className="text-center">
                                        <div className={`text-2xl font-bold ${item.match_score >= 80 ? 'text-emerald-400' :
                                                item.match_score >= 50 ? 'text-amber-400' : 'text-rose-400'
                                            }`}>{item.match_score}%</div>
                                        <div className="text-xs text-slate-500 uppercase tracking-wider">Match</div>
                                    </div>

                                    {/* Ideally create a detail view, for now just show info */}
                                    {/* <button className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-300">
                                        <FileText size={18} />
                                    </button> */}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
