import React, { useState, useRef, useEffect } from 'react';
import { Message as MessageType } from '../types';
import Message from './Message';
import { SendIcon } from './Icons';

interface ChatWindowProps {
    messages: MessageType[];
    onSendMessage: (message: string) => void;
    isLoading: boolean;
}

const ChatWindow: React.FC<ChatWindowProps> = ({ messages, onSendMessage, isLoading }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (input.trim() && !isLoading) {
            onSendMessage(input.trim());
            setInput('');
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend(e as any);
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-900">
            <header className="p-4 border-b border-gray-700">
                <h1 className="text-xl font-bold text-gray-100">Chat với Trợ lý Bán hàng</h1>
            </header>
            <div className="flex-1 p-4 overflow-y-auto">
                <div className="max-w-4xl mx-auto">
                    {messages.map((msg) => (
                        <Message key={msg.id} message={msg} />
                    ))}
                    {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
                         <div className="flex items-start gap-4 my-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-brand-primary">
                                <span className="w-5 h-5 animate-pulse rounded-full bg-gray-400"></span>
                            </div>
                            <div className="p-4 rounded-lg bg-gray-800">
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-75"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-150"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse delay-300"></span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>
            <div className="p-4 border-t border-gray-700">
                <form onSubmit={handleSend} className="max-w-4xl mx-auto flex items-center gap-4 bg-gray-800 p-2 rounded-lg">
                    <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Hỏi trợ lý bất cứ điều gì..."
                        className="flex-1 bg-transparent border-none focus:ring-0 resize-none text-gray-100 placeholder-gray-400"
                        rows={1}
                        disabled={isLoading}
                    />
                    <button type="submit" disabled={isLoading} className="bg-brand-primary p-2 rounded-full text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-brand-secondary transition-colors">
                        <SendIcon className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatWindow;