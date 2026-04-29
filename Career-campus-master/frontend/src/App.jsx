import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import { UploadSection } from './components/UploadSection';
import { Dashboard } from './components/Dashboard';
import { Chat } from './components/Chat';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { History } from './pages/History';
import { Analysis } from './pages/Analysis';
import { LogOut, History as HistoryIcon, User } from 'lucide-react';

function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    return (
        <nav className="absolute top-0 w-full z-50 p-6 flex justify-between items-center text-slate-300">
            <Link to="/" className="text-xl font-bold text-white hover:text-primary-400 transition-colors">CareerCampus</Link>
            <div className="flex items-center space-x-6">
                {user ? (
                    <>
                        <Link to="/history" className="hover:text-white flex items-center space-x-2 transition-colors">
                            <HistoryIcon size={18} />
                            <span>History</span>
                        </Link>
                        <div className="flex items-center space-x-4 border-l border-white/10 pl-6">
                            <span className="text-sm font-medium text-slate-400">{user.email}</span>
                            <button onClick={() => { logout(); navigate('/login'); }} className="text-rose-400 hover:text-rose-300 transition-colors" title="Logout">
                                <LogOut size={18} />
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="hover:text-white transition-colors">Login</Link>
                        <Link to="/signup" className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white transition-all font-medium">Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

function MainApp() {
    const { user } = useAuth();
    const navigate = useNavigate();

    const handleAnalysisComplete = (data) => {
        // Navigate to analysis page with state
        navigate('/analysis', { state: data });
    };

    return (
        <div className="max-w-7xl mx-auto relative z-10 space-y-8 pt-24 pb-12">
            <header className="text-center space-y-4 py-8">
                <h1 className="text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-400 via-indigo-300 to-purple-400">
                    AI Career Assistant
                </h1>
                <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
                    Analyze your job fit, identify skill gaps, and get instant answers tailored to your profile.
                </p>
                {!user && (
                    <div className="pt-4">
                        <Link to="/signup" className="text-primary-400 hover:underline">Create an account</Link> to save your history.
                    </div>
                )}
            </header>
            <UploadSection onAnalysisComplete={handleAnalysisComplete} />
        </div>
    );
}

function App() {
    return (
        <Router>
            <AuthProvider>
                <div className="min-h-screen bg-slate-950 text-white p-6 relative overflow-hidden font-sans">
                    {/* Background Gradients - Professional & Subtle */}
                    <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-primary-900/20 rounded-full blur-[100px] -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
                    <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-indigo-900/10 rounded-full blur-[100px] translate-x-1/2 translate-y/2 pointer-events-none" />

                    <Navbar />

                    <Routes>
                        <Route path="/" element={<MainApp />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/history" element={<History />} />
                        <Route path="/analysis" element={<Analysis />} />
                    </Routes>
                </div>
            </AuthProvider>
        </Router>
    );
}

export default App;
