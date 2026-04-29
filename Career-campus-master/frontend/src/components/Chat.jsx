import { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, Loader2 } from 'lucide-react';
import { api } from '../api';

export function Chat({ sessionId }) {
    const [messages, setMessages] = useState([
        { role: 'ai', content: "Hi! I've analyzed your resume against the job description. Do you have any specific questions about how to improve your chances?" }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input.trim();
        setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
        setInput('');
        setIsLoading(true);

        try {
            const result = await api.chat(userMsg, sessionId);
            setMessages(prev => [...prev, { role: 'ai', content: result.answer }]);
        } catch (error) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'ai', content: "Sorry, I encountered an error. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="glass-panel max-w-4xl mx-auto overflow-hidden flex flex-col h-[600px] animate-slide-up">
            <div className="p-4 border-b border-white/10 bg-slate-800/50">
                <h2 className="text-xl font-semibold flex items-center space-x-2">
                    <Bot className="text-primary-400" />
                    <span>Career Assistant Chat</span>
                </h2>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`flex items-start max-w-[80%] space-x-3 ${msg.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                            <div className={`p-2 rounded-full flex-shrink-0 ${msg.role === 'user' ? 'bg-primary-500' : 'bg-purple-500'}`}>
                                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                            </div>
                            <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-primary-500/20 text-white rounded-tr-none' : 'bg-slate-700/50 text-slate-200 rounded-tl-none'}`}>
                                <p className="whitespace-pre-wrap">{msg.content}</p>
                            </div>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 rounded-full bg-purple-500 flex-shrink-0">
                                <Bot size={20} />
                            </div>
                            <div className="bg-slate-700/50 p-4 rounded-2xl rounded-tl-none flex items-center">
                                <Loader2 className="animate-spin text-slate-400" size={20} />
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSend} className="p-4 border-t border-white/10 bg-slate-800/50 flex space-x-4">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ask a question about your match or missing skills..."
                    className="flex-1 bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-primary-500 transition-colors"
                />
                <button
                    type="submit"
                    disabled={isLoading || !input.trim()}
                    className="btn-primary px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                    <Send size={20} />
                </button>
            </form>
        </div>
    );
}
