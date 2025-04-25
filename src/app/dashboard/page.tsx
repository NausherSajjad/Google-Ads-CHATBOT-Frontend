"use client";

import React, { useState, useRef, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import SettingsModal from "@/components/SettingsModal";
import { useRouter } from "next/navigation";
import { 
  Send, 
  Search, 
  MoreHorizontal, 
  ArrowDown, 
  Check, 
  Settings, 
  Wrench, 
  Upload, 
  LogOut 
} from "lucide-react";
import { useAuthProtection } from '@/lib/auth';
import { getUserData, clearUserData, getCurrentChat, queryChatMessage, resetCurrentChat } from '@/lib/api';

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  isLoading?: boolean;
}

export default function Dashboard() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      content: "Hey! How can I help you today? 😊",
      isUser: false,
      timestamp: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedMemoryFull, setSavedMemoryFull] = useState(true);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [currentChat, setCurrentChat] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Protect this route - redirect to login if not authenticated
  useAuthProtection();

  // Reset messages to initial state
  const resetMessages = () => {
    setMessages([
      {
        id: "1",
        content: "Hey! How can I help you today? 😊",
        isUser: false,
        timestamp: new Date(),
      },
    ]);
  };

  // Listen for route changes to update the chat
  useEffect(() => {
    // Check for chat data on initial load and every time the route changes
    const checkChat = () => {
      const chat = getCurrentChat();
      
      // If chat has changed or a new chat is created, reset messages
      if (chat && (!currentChat || chat.chat_id !== currentChat.chat_id)) {
        // Reset messages when a new chat is created or when switching chats
        resetMessages();
        setCurrentChat(chat);
      } else if (!chat && currentChat) {
        // If chat was removed, clear current chat
        setCurrentChat(null);
      } else if (chat && !currentChat) {
        // If we have a chat in storage but not in state
        setCurrentChat(chat);
        // Also reset messages when restoring a chat from storage
        resetMessages();
      }
    };
    
    // Run initial check
    checkChat();
    
    // Set up local storage event listener to detect changes from other tabs
    window.addEventListener('storage', checkChat);
    
    return () => {
      window.removeEventListener('storage', checkChat);
    };
  }, [currentChat]);
  
  // Refresh chat when focus returns to window (useful for detecting changes from other tabs)
  useEffect(() => {
    const handleFocus = () => {
      const chat = getCurrentChat();
      if (chat && (!currentChat || chat.chat_id !== currentChat.chat_id)) {
        setCurrentChat(chat);
      }
    };
    
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [currentChat]);

  // Listen for custom chat events
  useEffect(() => {
    const handleChatReset = () => {
      resetMessages();
      setCurrentChat(null);
    };

    const handleChatCreated = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail && customEvent.detail.chatId) {
        // Ensure messages are reset when a new chat is created
        resetMessages();
        
        // Refresh the chat data from localStorage
        const chat = getCurrentChat();
        if (chat) {
          setCurrentChat(chat);
        }
      }
    };

    // Add event listeners
    window.addEventListener('chat-reset', handleChatReset);
    window.addEventListener('chat-created', handleChatCreated);

    return () => {
      window.removeEventListener('chat-reset', handleChatReset);
      window.removeEventListener('chat-created', handleChatCreated);
    };
  }, []);

  // Handle user logout
  const handleLogout = () => {
    clearUserData();
    router.push('/login');
  };

  // Scroll to bottom when new messages are added
  useEffect(() => {
    if (isAtBottom) {
      scrollToBottom();
    }
  }, [messages]);

  // Handle scroll events to show/hide scroll button
  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const isBottom = Math.abs(scrollHeight - scrollTop - clientHeight) < 10;
      setIsAtBottom(isBottom);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Close more menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        moreMenuRef.current && 
        !moreMenuRef.current.contains(event.target as Node) &&
        moreButtonRef.current && 
        !moreButtonRef.current.contains(event.target as Node)
      ) {
        setShowMoreMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isProcessing) return;

    // Get chat ID from current chat
    const chatId = currentChat?.chat_id;
    if (!chatId) {
      // If no chat ID is available, show an error or create a new chat
      console.error("No active chat found");
      return;
    }

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    // Clear input and add loading state
    const userInput = inputValue;
    setInputValue("");
    setMessages((prev) => [...prev, userMessage]);
    
    // Add a loading message for the AI response
    const loadingMessageId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, {
      id: loadingMessageId,
      content: "Thinking...",
      isUser: false,
      isLoading: true,
      timestamp: new Date(),
    }]);
    
    // Set processing state
    setIsProcessing(true);
    
    try {
      // Call the API to get the AI response
      const response = await queryChatMessage(chatId, userInput);
      
      // Remove the loading message and add the real response
      setMessages((prev) => prev.filter(msg => msg.id !== loadingMessageId));
      setMessages((prev) => [...prev, {
        id: (Date.now() + 2).toString(),
        content: response.answer,
        isUser: false,
        timestamp: new Date(),
      }]);
    } catch (error) {
      // Handle errors - remove loading message and show error
      setMessages((prev) => prev.filter(msg => msg.id !== loadingMessageId));
      setMessages((prev) => [...prev, {
        id: (Date.now() + 2).toString(),
        content: "Sorry, I encountered an error while processing your request. Please try again.",
        isUser: false,
        timestamp: new Date(),
      }]);
      console.error("Error sending message:", error);
    } finally {
      setIsProcessing(false);
      
      // Focus input after sending
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  // Auto resize textarea as user types
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const target = e.target;
    setInputValue(target.value);
    target.style.height = "auto";
    target.style.height = `${Math.min(target.scrollHeight, 200)}px`;
  };

  const toggleMoreMenu = () => {
    setShowMoreMenu(!showMoreMenu);
  };

  const handleSettingsClick = () => {
    setShowSettingsModal(true);
    setShowMoreMenu(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-black">
      <Sidebar />

      <main className="flex flex-col flex-1 overflow-hidden">
        {/* Navbar */}
        <nav className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg font-semibold text-gray-800 dark:text-white">
              {currentChat ? currentChat.title : "Contact Lens"}
            </h1>
            <div className="hidden md:flex items-center text-sm text-gray-500 dark:text-gray-400">
              {currentChat && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {new Date(currentChat.created_at).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2 relative">
            <button 
              ref={moreButtonRef}
              onClick={toggleMoreMenu}
              className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <MoreHorizontal
                size={20}
                className="text-gray-500 dark:text-gray-400"
              />
            </button>

            {/* More Options Menu (Dropdown/Modal) */}
            {showMoreMenu && (
              <div 
                ref={moreMenuRef}
                className="absolute right-0 top-10 bg-white dark:bg-gray-800 shadow-lg rounded-lg py-2 w-64 z-10 border border-gray-200 dark:border-gray-700"
              >
                <div className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer">
                  <Search size={18} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-gray-800 dark:text-white">Explore Contact Lens</span>
                </div>
                <div className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer">
                  <Wrench size={18} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-gray-800 dark:text-white">Customize Contact Lens</span>
                </div>
                <div 
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer"
                  onClick={handleSettingsClick}
                >
                  <Settings size={18} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-gray-800 dark:text-white">Settings</span>
                </div>
                <div className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer">
                  <Upload size={18} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-gray-800 dark:text-white">Upgrade Plan</span>
                </div>
                <div 
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer"
                  onClick={handleLogout}
                >
                  <LogOut size={18} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-gray-800 dark:text-white">Log out</span>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Chat Container */}
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 scroll-smooth max-w-3xl mx-auto w-full"
        >
          {/* Show a welcome message if there's no chat yet */}
          {!currentChat && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center p-6 max-w-md">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">
                  Welcome to Contact Lens
                </h2>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  Click on "Contact Lens" in the sidebar to start a new chat.
                </p>
              </div>
            </div>
          )}
          
          {/* Display messages */}
          {messages.map((message) => (
            <div key={message.id} className="flex mb-6 w-full">
              <div
                className={`max-w-[90%] px-4 py-2 rounded-lg ${
                  message.isUser
                    ? "bg-blue-500 text-white ml-auto"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white"
                } ${message.isLoading ? "animate-pulse" : ""}`}
              >
                {message.content}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />

          {/* Scroll to bottom button */}
          {!isAtBottom && (
            <button
              onClick={scrollToBottom}
              className="fixed bottom-24 right-6 p-2 bg-white dark:bg-gray-800 rounded-full shadow-lg border border-gray-200 dark:border-gray-700"
            >
              <ArrowDown
                size={20}
                className="text-gray-500 dark:text-gray-400"
              />
            </button>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 dark:border-gray-700 p-4">
          <form
            onSubmit={handleSendMessage}
            className="relative max-w-3xl mx-auto"
          >
            <div className="relative flex items-center">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                placeholder={currentChat ? "Type your message..." : "Click 'Contact Lens' in the sidebar to start a chat"}
                className="w-full py-3 pl-4 pr-12 bg-gray-100 dark:bg-gray-700 rounded-lg resize-none overflow-hidden focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 dark:text-white"
                rows={1}
                style={{ minHeight: "56px" }}
                disabled={!currentChat || isProcessing}
              />
              <div className="absolute right-2 flex gap-2">
                <button
                  type="submit"
                  disabled={!inputValue.trim() || !currentChat || isProcessing}
                  className={`p-2 rounded-md ${
                    inputValue.trim() && currentChat && !isProcessing
                      ? "text-blue-500 hover:bg-gray-200 dark:hover:bg-gray-700"
                      : "text-gray-400 cursor-not-allowed"
                  }`}
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>

      {/* Settings Modal */}
      <SettingsModal 
        isOpen={showSettingsModal} 
        onClose={() => setShowSettingsModal(false)} 
      />
    </div>
  );
}