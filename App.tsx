import React, { useState, useCallback, useEffect } from 'react';
import { summarizeVideo, continueChat } from './services/geminiService';
import FileUpload from './components/FileUpload';
import ChatDisplay from './components/SummaryDisplay';
import Loader from './components/Loader';
import VideoPlayer from './components/VideoPlayer';
import ChatInput from './components/ChatInput';

export interface ConversationTurn {
    role: 'user' | 'model';
    text: string;
}

const App: React.FC = () => {
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
    const [conversation, setConversation] = useState<ConversationTurn[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string>('');
    const [currentPrompt, setCurrentPrompt] = useState<string>('');

    useEffect(() => {
        if (!videoFile) {
            setVideoPreviewUrl(null);
            return;
        }

        const objectUrl = URL.createObjectURL(videoFile);
        setVideoPreviewUrl(objectUrl);

        // Revoke the object URL on cleanup to prevent memory leaks
        return () => URL.revokeObjectURL(objectUrl);
    }, [videoFile]);

    const handleFileSelect = (file: File | null) => {
        setVideoFile(file);
        setConversation([]);
        setError('');
        setCurrentPrompt('');
    };

    const handleSummarize = useCallback(async () => {
        if (!videoFile) {
            setError('Please select a video file first.');
            return;
        }

        setIsLoading(true);
        setError('');
        setConversation([]);

        try {
            const summary = await summarizeVideo(videoFile);
            setConversation([
                { role: 'user', text: "Summarize this video in bullet points. Focus on the key information, events, and objects shown." },
                { role: 'model', text: summary }
            ]);
        } catch (e: unknown) {
            if (e instanceof Error) {
                setError(e.message || 'An unexpected error occurred.');
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setIsLoading(false);
        }
    }, [videoFile]);

    const handleSendFollowUp = useCallback(async () => {
        if (!videoFile || !currentPrompt.trim()) {
            return;
        }

        setIsLoading(true);
        setError('');

        const newConversation: ConversationTurn[] = [...conversation, { role: 'user', text: currentPrompt }];
        setConversation(newConversation);
        setCurrentPrompt('');

        try {
            const response = await continueChat(videoFile, newConversation);
            setConversation([...newConversation, { role: 'model', text: response }]);
        } catch (e: unknown) {
            if (e instanceof Error) {
                setError(e.message || 'An unexpected error occurred.');
            } else {
                setError('An unexpected error occurred.');
            }
            // If the API call fails, remove the optimistic user message
            setConversation(conversation);
        } finally {
            setIsLoading(false);
        }

    }, [videoFile, currentPrompt, conversation]);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-4 font-sans text-slate-200">
            <div className="w-full max-w-3xl mx-auto">
                <main className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl shadow-2xl p-6 md:p-10 space-y-8">
                    <header className="text-center">
                        <h1 className="text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">
                            Video Insights AI
                        </h1>
                        <p className="text-slate-400 mt-2">
                            Upload a video and let Gemini Pro provide a quick, bulleted summary.
                        </p>
                    </header>
                    
                    <div className="space-y-6">
                        <FileUpload onFileSelect={handleFileSelect} disabled={isLoading} />
                        
                        {videoPreviewUrl && <VideoPlayer src={videoPreviewUrl} />}
                        
                        {conversation.length === 0 && (
                            <button
                                onClick={handleSummarize}
                                disabled={!videoFile || isLoading}
                                className="w-full bg-indigo-600 text-white font-semibold py-3 px-6 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-500/50 transition-all duration-300 disabled:bg-slate-600 disabled:cursor-not-allowed disabled:opacity-70 flex items-center justify-center"
                            >
                                {isLoading ? 'Analyzing...' : 'Generate Summary'}
                            </button>
                        )}
                    </div>

                    {isLoading && conversation.length === 0 && <Loader />}
                    
                    {error && (
                        <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg" role="alert">
                            <strong className="font-bold">Error: </strong>
                            <span className="block sm:inline">{error}</span>
                        </div>
                    )}
                    
                    {conversation.length > 0 && (
                        <div className="space-y-6">
                            <ChatDisplay conversation={conversation} />
                            {isLoading && conversation.length > 0 && <Loader />}
                             <ChatInput 
                                prompt={currentPrompt}
                                setPrompt={setCurrentPrompt}
                                onSubmit={handleSendFollowUp}
                                disabled={isLoading}
                            />
                        </div>
                    )}
                </main>
                <footer className="text-center mt-6 text-slate-500 text-sm">
                    <p>Powered by Google Gemini</p>
                </footer>
            </div>
        </div>
    );
};

export default App;