import { PieChart, List, CheckCircle, XCircle, Target, Lightbulb, TrendingUp } from 'lucide-react';

export function Dashboard({ data }) {
    if (!data) return null;
    const { match_score, matching_skills, missing_skills, summary, actionable_tip } = data;

    const getScoreColor = (score) => {
        if (score >= 80) return 'text-emerald-400';
        if (score >= 60) return 'text-amber-400';
        return 'text-rose-400';
    };

    const getScoreLabel = (score) => {
        if (score >= 80) return 'Strong Match';
        if (score >= 60) return 'Good Match';
        return 'Fair Match';
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-slide-up">
            {/* Match Score Card */}
            <div className="glass-panel p-6 space-y-4 border-t border-white/5 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <Target size={100} />
                </div>
                <div className="flex items-center space-x-3 text-slate-300">
                    <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                        <Target size={20} />
                    </div>
                    <h3 className="font-semibold">Match Score</h3>
                </div>
                <div className="space-y-1">
                    <div className={`text-5xl font-bold ${getScoreColor(match_score)}`}>
                        {match_score}<span className="text-2xl text-slate-500">/100</span>
                    </div>
                    <p className={`text-lg font-medium ${getScoreColor(match_score)} opacity-90`}>
                        {getScoreLabel(match_score)}
                    </p>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                        className={`h-full transition-all duration-1000 ease-out ${match_score >= 80 ? 'bg-emerald-500' :
                            match_score >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                        style={{ width: `${match_score}%` }}
                    />
                </div>
                <p className="text-sm text-slate-400 pt-2 border-t border-white/5">
                    {summary}
                </p>
            </div>

            {/* Actionable Tip Card */}
            <div className="glass-panel p-6 bg-gradient-to-r from-indigo-900/30 to-slate-900/40 border-indigo-500/20 relative overflow-hidden group md:col-span-2">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                    <TrendingUp size={100} />
                </div>
                <div className="flex items-start space-x-4 relative z-10">
                    <div className="p-3 bg-indigo-500/20 rounded-xl text-indigo-400 shrink-0">
                        <Lightbulb size={24} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-indigo-200 mb-2 flex items-center">
                            Strategic Career Insight
                        </h3>
                        <p className="text-slate-300 leading-relaxed text-sm md:text-base">{actionable_tip}</p>
                    </div>
                </div>
            </div>

            {/* Skills Analysis */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Matching Skills */}
                <div className="glass-panel p-6 h-full border-l-4 border-emerald-500/50">
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                            <CheckCircle size={20} />
                        </div>
                        <h3 className="font-semibold text-lg text-slate-100">Matching Skills</h3>
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                        {matching_skills && matching_skills.map((skill, idx) => (
                            <span key={idx} className="bg-emerald-500/10 text-emerald-300 px-3 py-1.5 rounded-md text-sm border border-emerald-500/20 font-medium">
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Missing Skills */}
                <div className="glass-panel p-6 h-full border-l-4 border-rose-500/50">
                    <div className="flex items-center space-x-3 mb-4">
                        <div className="p-2 bg-rose-500/10 rounded-lg text-rose-400">
                            <XCircle size={20} />
                        </div>
                        <h3 className="font-semibold text-lg text-slate-100">Missing Skills (Gap Analysis)</h3>
                    </div>
                    <div className="space-y-3">
                        {missing_skills && missing_skills.length > 0 ? missing_skills.map((skill, idx) => (
                            <div key={idx} className="flex items-start space-x-3 bg-rose-500/5 p-3 rounded-lg border border-rose-500/10">
                                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                                <span className="text-slate-300 text-sm leading-relaxed">{skill}</span>
                            </div>
                        )) : <span className="text-slate-500 italic">No major gaps identified.</span>}
                    </div>
                </div>
            </div>
        </div>
    );
}
