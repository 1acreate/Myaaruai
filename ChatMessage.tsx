
import React from 'react';
import type { Message } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isModel = message.role === 'model';

  const handleDownload = () => {
    if (!message.code) return;

    const fileExtension = message.code.language === 'html' ? 'html' : 'txt';
    const blob = new Blob([message.code.content], { type: `text/${fileExtension};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aaru-code.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`flex items-start gap-3 ${isModel ? 'justify-start' : 'justify-end'}`}>
      {isModel && (
        <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-sm">
          A
        </div>
      )}
      <div className={`flex flex-col ${isModel ? 'items-start' : 'items-end'}`}>
        <div
          className={`px-4 py-3 rounded-2xl max-w-lg md:max-w-xl shadow-md whitespace-pre-wrap ${
            isModel
              ? 'bg-white text-gray-800 rounded-tl-none'
              : 'bg-indigo-500 text-white rounded-br-none'
          }`}
        >
          {message.text}
        </div>
        {message.code && (
          <div className="mt-2 w-full max-w-lg md:max-w-xl bg-gray-800 text-white rounded-lg shadow-lg overflow-hidden">
            <div className="flex justify-between items-center px-4 py-2 bg-gray-700 text-sm">
              <span className="text-gray-300">{message.code.language}</span>
              <button
                onClick={handleDownload}
                className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500 hover:bg-indigo-600 rounded-md text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
                Download
              </button>
            </div>
            <pre className="p-4 text-sm overflow-x-auto">
              <code className={`language-${message.code.language}`}>{message.code.content}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
