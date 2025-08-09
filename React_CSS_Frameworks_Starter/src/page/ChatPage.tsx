// src/page/ChatPage.tsx

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ChatBox, { Message } from '../components/ChatBox';
import ThemeSelector from '../components/ThemeSelector';
import { PlusIcon, ArrowLeftOnRectangleIcon, SparklesIcon } from '@heroicons/react/24/solid';

interface Conversation {
    id: number;
    title: string;
}

const ChatPage: React.FC = () => {
    const { token, logout, username } = useAuth();
    const { conversationId } = useParams();
    const navigate = useNavigate();

    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const ws = useRef<WebSocket | null>(null);

    const handleNewChat = () => {
        if (conversationId) {
            navigate('/chat');
        }
        setMessages([]);
    };

    // Fetch conversation history
    useEffect(() => {
        if (token) {
            axios.get('http://localhost:8000/conversations', { headers: { Authorization: `Bearer ${token}` } })
                 .then(response => setConversations(response.data))
                 .catch(console.error);
        }
    }, [token]);

    // Fetch messages for a selected conversation
    useEffect(() => {
        if (conversationId && token) {
            setIsTyping(false);
            axios.get(`http://localhost:8000/conversations/${conversationId}`, { headers: { Authorization: `Bearer ${token}` } })
                 .then(response => {
                     const formattedMessages = response.data.messages.map((m: any) => ({ ...m, id: m.id.toString() }));
                     setMessages(formattedMessages);
                 })
                 .catch(() => navigate('/chat'));
        } else {
            setMessages([]);
        }
    }, [conversationId, token, navigate]);

    // --- THIS IS THE NEW, ROBUST WEBSOCKET LOGIC ---
    useEffect(() => {
        if (!token) return;

        const connectWebSocket = () => {
            ws.current = new WebSocket(`ws://localhost:8000/ws/${token}`);

            ws.current.onopen = () => {
                console.log("WebSocket Connected");
            };

            ws.current.onclose = (event) => {
                console.log("WebSocket Disconnected. Code:", event.code);
                // Don't try to reconnect if the disconnection was intentional (e.g., policy violation)
                if (event.code !== 1008) {
                    console.log("Attempting to reconnect in 5 seconds...");
                    setTimeout(connectWebSocket, 5000);
                }
            };

            ws.current.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (data.event === "new_conversation") {
                        setConversations(prev => [data, ...prev].sort((a, b) => b.id - a.id));
                        navigate(`/chat/${data.id}`);
                        return;
                    }
                } catch (e) {
                    const messageText = event.data;
                    if (messageText === '[EOS]') {
                        setIsTyping(false);
                        return;
                    }
                    if (messageText.startsWith('[ERROR]')) {
                        console.error("WebSocket Error from server:", messageText);
                        setIsTyping(false);
                        // Optionally, display the error to the user
                        setMessages(prev => [...prev, {id: Date.now().toString(), text: messageText, sender: 'ai'}]);
                        return;
                    }
                    setIsTyping(true);
                    setMessages(prev => {
                        const last = prev[prev.length - 1];
                        if (last && last.sender === 'ai') {
                            const updatedLast = { ...last, text: last.text + messageText };
                            return [...prev.slice(0, -1), updatedLast];
                        }
                        return [...prev, { id: Date.now().toString(), text: messageText, sender: 'ai' }];
                    });
                }
            };

            ws.current.onerror = (err) => {
                console.error("WebSocket error observed:", err);
                ws.current?.close(); // This will trigger the onclose logic to attempt reconnection
            };
        };

        connectWebSocket();

        // This is the cleanup function. It runs when the component is unmounted.
        return () => {
            if (ws.current) {
                // Prevent the reconnect logic from firing when we intentionally navigate away
                ws.current.onclose = null;
                ws.current.close();
            }
        };
    }, [token, navigate]); // Rerun this effect only if the token changes

    const sendMessage = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (input.trim() && ws.current?.readyState === WebSocket.OPEN) {
            const userMessage: Message = { id: Date.now().toString(), text: input, sender: 'user' };
            setMessages(prev => [...prev, userMessage]);
            ws.current.send(JSON.stringify({
                message: input,
                conversation_id: conversationId ? parseInt(conversationId) : null
            }));
            setInput('');
            setIsTyping(true);
        } else {
            // This provides feedback if the send fails
            console.error("Cannot send message, WebSocket is not open. State:", ws.current?.readyState);
        }
    };

    return (
        <div className="flex h-screen bg-[var(--bg-primary)] text-[var(--text-primary)]">
            <aside className="w-64 bg-[var(--bg-secondary)] flex flex-col flex-shrink-0">
                <div className="p-4 border-b border-[var(--border-color)]">
                    <button onClick={handleNewChat} className="flex items-center justify-center gap-2 w-full p-2 rounded-md font-semibold bg-[var(--accent-color)] text-white hover:bg-[var(--accent-hover)] transition-colors">
                        <PlusIcon className="h-5 w-5" /> New Chat
                    </button>
                </div>
                <nav className="flex-1 overflow-y-auto p-2 space-y-1">
                    {conversations.map(c => (
                        <NavLink key={c.id} to={`/chat/${c.id}`} className={({ isActive }) => `block p-2 rounded truncate text-sm transition-colors ${isActive ? 'bg-[var(--accent-color)] text-white' : 'hover:bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'}`}>
                            {c.title}
                        </NavLink>
                    ))}
                </nav>
                <div className="p-2 border-t border-[var(--border-color)]">
                  <ThemeSelector />
                  <div className="flex items-center justify-between p-2 mt-2">
                    <span className="font-semibold text-sm text-[var(--text-primary)] truncate">{username}</span>
                    <button onClick={logout} title="Logout" className="p-2 rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] hover:text-red-500 transition-colors">
                      <ArrowLeftOnRectangleIcon className="h-5 w-5" />
                    </button>
                  </div>
                </div>
            </aside>
            <main className="flex-1 flex flex-col">
                <ChatBox 
                    messages={messages} 
                    input={input} 
                    isTyping={isTyping} 
                    onInputChange={(e) => setInput(e.target.value)} 
                    onSendMessage={sendMessage} 
                />
                {messages.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 pointer-events-none ml-64">
                        <div className="w-16 h-16 mb-4 flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 rounded-full">
                           <SparklesIcon className="w-10 h-10 text-white"/>
                        </div>
                        <h1 className="text-4xl font-bold text-[var(--text-primary)]">How can I help you today?</h1>
                    </div>
                )}
            </main>
        </div>
    );
};

export default ChatPage;