// src/components/ChatBox.tsx

import React, { useRef, useEffect } from 'react';
import { PaperAirplaneIcon, UserCircleIcon, SparklesIcon } from '@heroicons/react/24/solid';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// --- The NEW, SIMPLER plugins for highlighting ---
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';


// --- Define the structure of a Message ---
export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
}

// --- Define the Props for the main ChatBox component ---
interface ChatBoxProps {
  messages: Message[];
  input: string;
  isTyping: boolean;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSendMessage: (e: React.FormEvent<HTMLFormElement>) => void;
}

// The MessageContent component is now much simpler.
// It no longer needs a custom 'code' renderer because the plugins handle it.
const MessageContent: React.FC<{ text: string }> = ({ text }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeRaw, rehypeHighlight]}
      components={{
        // Use 'div' to style the root element
        div: ({node, ...props}) => (
          <div className="prose prose-invert prose-sm max-w-none" {...props} />
        ),
      }}
    >
      {text}
    </ReactMarkdown>
  );
};


// --- The main ChatBox component ---
const ChatBox: React.FC<ChatBoxProps> = ({ messages, input, isTyping, onInputChange, onSendMessage }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      const form = e.currentTarget.closest('form');
      if (form) {
        form.requestSubmit();
      }
    }
  };


  return (
    <div className="flex flex-col flex-1 h-full max-h-screen">
      <main className="flex-1 overflow-y-auto p-4">
        <div className="max-w-3xl mx-auto w-full">
          {messages.map((msg) => (
            <div key={msg.id} className="flex items-start gap-4 my-6">
              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                ${msg.sender === 'user' ? 'bg-[var(--accent-color)]' : 'bg-gray-600'}`}>
                {msg.sender === 'user' ? (
                  <UserCircleIcon className="w-6 h-6 text-white" />
                ) : (
                  <SparklesIcon className="w-6 h-6 text-white" />
                )}
              </div>
              <div className="flex-grow min-w-0">
                <div className={`font-bold text-[var(--text-primary)] mb-1`}>
                  {msg.sender === 'user' ? 'You' : 'Gemini'}
                </div>
                {msg.sender === 'user' ? (
                   <div className="whitespace-pre-wrap">{msg.text}</div>
                ) : (
                   <MessageContent text={msg.text} />
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-start gap-4 my-6">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-600 flex items-center justify-center">
                <SparklesIcon className="w-6 h-6 text-white" />
              </div>
              <div className="flex-grow">
                <div className="font-bold text-[var(--text-primary)] mb-1">Gemini</div>
                <div className="bg-transparent rounded-lg p-4">
                  <div className="flex items-center justify-start space-x-2">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.2s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:0.4s]"></div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
        <div ref={messagesEndRef} />
      </main>

      <footer className="bg-[var(--bg-primary)] p-4 border-t border-[var(--border-color)]">
        <div className="max-w-3xl mx-auto w-full">
          <form onSubmit={onSendMessage} className="flex items-center space-x-2 bg-[var(--bg-tertiary)] rounded-full p-2 shadow-md">
            <input
              type="text"
              value={input}
              onChange={onInputChange}
              onKeyDown={handleKeyDown}
              placeholder="Ask Gemini anything..."
              className="flex-1 bg-transparent focus:outline-none text-[var(--text-primary)] placeholder-[var(--text-secondary)] px-4"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-3 bg-[var(--accent-color)] rounded-full text-white disabled:bg-gray-600 disabled:cursor-not-allowed hover:bg-[var(--accent-hover)] transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-tertiary)] focus:ring-[var(--accent-color)]"
            >
              <PaperAirplaneIcon className="h-6 w-6" />
            </button>
          </form>
        </div>
      </footer>
    </div>
  );
};

export default ChatBox;