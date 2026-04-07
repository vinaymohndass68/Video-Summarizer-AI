import React, { useState, useCallback } from 'react';
import CopyIcon from './icons/CopyIcon';
import ShareIcon from './icons/ShareIcon';

interface ModelMessageProps {
    summary: string;
}

const ModelMessage: React.FC<ModelMessageProps> = ({ summary }) => {
    const [copyButtonText, setCopyButtonText] = useState('Copy');

    const handleCopy = useCallback(() => {
        navigator.clipboard.writeText(summary).then(() => {
            setCopyButtonText('Copied!');
            setTimeout(() => setCopyButtonText('Copy'), 2000);
        }).catch(err => {
            console.error('Failed to copy text: ', err);
            setCopyButtonText('Failed');
             setTimeout(() => setCopyButtonText('Copy'), 2000);
        });
    }, [summary]);

    const handleShare = useCallback(() => {
        const shareText = `Here's a summary from Video Insights AI:\n\n${summary}`;
        const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    }, [summary]);

    const summaryPoints = summary
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.startsWith('*') || line.startsWith('-'))
        .map(line => line.substring(1).trim());

    if (summary.trim().length === 0) {
        return null;
    }
    
    const renderContent = () => {
        if (summaryPoints.length > 0) {
            return (
                <ul className="list-disc list-inside space-y-2 text-slate-300">
                    {summaryPoints.map((point, index) => (
                        <li key={index}>{point}</li>
                    ))}
                </ul>
            );
        }
        return <p className="text-slate-300 whitespace-pre-wrap">{summary}</p>;
    };

    const title = summaryPoints.length > 0 ? 'Video Summary' : 'Analysis Result';

    return (
        <div className="bg-slate-900/50 p-6 rounded-lg space-y-4 border border-slate-700">
            <div className="flex justify-between items-start gap-4">
                <h3 className="text-lg font-semibold text-indigo-300 flex-shrink-0">{title}</h3>
                <div className="flex items-center space-x-2 flex-shrink-0">
                    <button
                        onClick={handleCopy}
                        className="flex items-center space-x-1.5 text-slate-400 hover:text-white transition-colors duration-200 bg-slate-800/50 hover:bg-slate-700 px-3 py-1.5 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        aria-label="Copy summary to clipboard"
                    >
                        <CopyIcon className="w-4 h-4" />
                        <span>{copyButtonText}</span>
                    </button>
                    <button
                        onClick={handleShare}
                        className="flex items-center space-x-1.5 text-slate-400 hover:text-white transition-colors duration-200 bg-slate-800/50 hover:bg-slate-700 px-3 py-1.5 rounded-md text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                        aria-label="Share summary on WhatsApp"
                    >
                        <ShareIcon className="w-4 h-4" />
                        <span>Share</span>
                    </button>
                </div>
            </div>
            {renderContent()}
        </div>
    );
};

export default ModelMessage;