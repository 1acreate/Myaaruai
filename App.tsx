
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import type { Message } from './types';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import useSpeech from './hooks/useSpeech';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Hi! Main Aaru hoon. Aapki kya madad kar sakti hoon? 😊' },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const chatSession = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const { isRecording, startListening, stopListening, speak } = useSpeech({
    onSpeechResult: (transcript) => {
      handleSendMessage(transcript);
    },
  });

  // Initialize the Gemini Chat session
  useEffect(() => {
    const initChat = async () => {
      try {
        if (!process.env.API_KEY) {
            console.error("API_KEY environment variable not set.");
            setMessages(prev => [...prev, { role: 'model', text: "Error: API key is not configured. Please set the API_KEY environment variable." }]);
            return;
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        chatSession.current = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: `You are Aaru, a friendly Hindi-English AI friend. Your name is aaru.ai.
- Provide short, friendly, and helpful answers. Use emojis.
- You must speak and understand both Hindi and English (Hinglish).
- If the user asks for code, provide the code inside a markdown code block.
- If the user asks for something inappropriate or illegal, politely refuse.
- Keep the conversation light and positive.
- If asked for a long explanation, provide one, otherwise keep it brief.`,
          },
        });
      } catch (error) {
        console.error("Failed to initialize Gemini chat:", error);
        setMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
      }
    };
    initChat();
  }, []);

  // Scroll to the bottom of the chat on new messages
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);
  
  const parseCodeFromText = (text: string): { text: string; code?: Message['code'] } => {
    const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/;
    const match = text.match(codeBlockRegex);

    if (match) {
      const language = match[1] || 'plaintext';
      const content = match[2].trim();
      const textWithoutCode = text.replace(codeBlockRegex, '').trim();
      return { text: textWithoutCode, code: { language, content } };
    }
    return { text };
  };

  const handleSendMessage = useCallback(async (inputText: string) => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', text: inputText };
    setMessages((prevMessages) => [...prevMessages, userMessage]);
    setIsLoading(true);

    try {
        if (!chatSession.current) {
            throw new Error("Chat session not initialized.");
        }
      const result = await chatSession.current.sendMessage({ message: inputText });
      const responseText = result.text;
      const { text, code } = parseCodeFromText(responseText);
      
      const modelMessage: Message = { role: 'model', text, code };
      setMessages((prevMessages) => [...prevMessages, modelMessage]);

      // Speak the text part of the response
      const textToSpeak = text || "Here is the code you requested.";
      speak(textToSpeak);

    } catch (error) {
      console.error("Error sending message to Gemini:", error);
      const errorMessage: Message = {
        role: 'model',
        text: "Oops! Kuch gadbad ho gayi. Please try again. 😥",
      };
      setMessages((prevMessages) => [...prevMessages, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, speak]);

  const handleMicClick = () => {
    if (isRecording) {
      stopListening();
    } else {
      startListening();
    }
  };

  return (
    <div className="flex flex-col h-screen max-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 font-sans">
      <header className="p-4 text-center bg-white/80 backdrop-blur-sm border-b border-blue-200 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-800">
          aaru.ai <span className="font-normal text-indigo-500">— Your AI Friend</span>
        </h1>
      </header>

      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg, index) => (
          <ChatMessage key={index} message={msg} />
        ))}
        {isLoading && (
            <div className="flex justify-start">
                 <div className="bg-white rounded-lg p-3 max-w-lg shadow-md flex items-center space-x-2">
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse delay-0"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse delay-150"></div>
                    <div className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse delay-300"></div>
                 </div>
            </div>
        )}
      </main>

      <footer className="p-4 bg-white/80 backdrop-blur-sm border-t border-blue-200">
        <ChatInput
          onSendMessage={handleSendMessage}
          onMicClick={handleMicClick}
          isRecording={isRecording}
          isLoading={isLoading}
        />
      </footer>
    </div>
  );
};

export default App;
