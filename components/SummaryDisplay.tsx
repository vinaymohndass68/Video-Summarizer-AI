import React from 'react';
import { ConversationTurn } from '../App';
import ModelMessage from './ModelMessage';

interface ChatDisplayProps {
    conversation: ConversationTurn[];
}

const ChatDisplay: React.FC<ChatDisplayProps> = ({ conversation }) => {
    return (
        <div className="space-y-6">
            {conversation.map((turn, index) => (
                <div key={index}>
                    {turn.role === 'user' ? (
                        <div className="flex justify-end">
                            <p className="bg-indigo-600/50 text-slate-100 rounded-lg rounded-br-none p-4 max-w-xl">
                                {turn.text}
                            </p>
                        </div>
                    ) : (
                         <ModelMessage summary={turn.text} />
                    )}
                </div>
            ))}
        </div>
    );
};

export default ChatDisplay;
