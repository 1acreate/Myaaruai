
import React, { useState } from 'react';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  onMicClick: () => void;
  isRecording: boolean;
  isLoading: boolean;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  onMicClick,
  isRecording,
  isLoading,
}) => {
  const [inputText, setInputText] = useState('');

  const handleSend = () => {
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSend();
    }
  };

  return (
    <div className="flex items-center gap-2 md:gap-4 max-w-3xl mx-auto">
      <input
        type="text"
        value={inputText}
        onChange={(e) => setInputText(e.target.value)}
        onKeyPress={handleKeyPress}
        placeholder="Aaru se kuch pucho..."
        disabled={isLoading || isRecording}
        className="flex-1 w-full px-4 py-3 bg-white border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-400 transition-shadow duration-200 shadow-sm disabled:bg-gray-100"
      />
      <button
        onClick={onMicClick}
        disabled={isLoading}
        className={`flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full transition-all duration-200 text-white shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 ${
          isRecording
            ? 'bg-red-500 hover:bg-red-600 animate-pulse focus:ring-red-400'
            : 'bg-indigo-500 hover:bg-indigo-600 focus:ring-indigo-400'
        } disabled:bg-gray-400 disabled:cursor-not-allowed`}
        aria-label={isRecording ? 'Stop recording' : 'Start recording'}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm5 8a1 1 0 100-2h-1a1 1 0 100 2h1zM4 8a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm2 6a1 1 0 011-1h2a1 1 0 110 2H7a1 1 0 01-1-1zm3 3a1 1 0 100-2h-1a1 1 0 100 2h1z" clipRule="evenodd" />
        </svg>
      </button>
      <button
        onClick={handleSend}
        disabled={isLoading || !inputText.trim()}
        className="flex-shrink-0 w-12 h-12 flex items-center justify-center bg-indigo-500 text-white rounded-full shadow-md hover:bg-indigo-600 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
        aria-label="Send message"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.428A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
        </svg>
      </button>
    </div>
  );
};

export default ChatInput;
