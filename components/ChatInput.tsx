import React from 'react';
import SendIcon from './icons/SendIcon';

interface ChatInputProps {
    prompt: string;
    setPrompt: (prompt: string) => void;
    onSubmit: () => void;
    disabled: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({ prompt, setPrompt, onSubmit, disabled }) => {

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!disabled) {
                onSubmit();
            }
        }
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!disabled) {
             onSubmit();
        }
    }

    return (
        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
            <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a follow-up question..."
                disabled={disabled}
                rows={1}
                className="flex-grow bg-slate-900/80 border border-slate-700 rounded-lg p-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none disabled:opacity-60 disabled:cursor-not-allowed"
                aria-label="Chat input"
            />
            <button
                type="submit"
                disabled={disabled || !prompt.trim()}
                className="bg-indigo-600 text-white rounded-lg p-3 hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 transition-all duration-300 disabled:bg-slate-600 disabled:cursor-not-allowed"
                aria-label="Send message"
            >
                <SendIcon className="w-6 h-6" />
            </button>
        </form>
    );
};

export default ChatInput;