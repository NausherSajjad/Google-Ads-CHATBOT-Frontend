"use client";

import React, { useState, useRef, useEffect } from "react";
import Sidebar from "@/components/Sidebar";
import SettingsModal from "@/components/SettingsModal";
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

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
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
  const [savedMemoryFull, setSavedMemoryFull] = useState(true);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);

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

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");

    // Simulate AI response after a short delay
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: `Creating a Next.js project is pretty simple. Here's a step-by-step guide to get you started:`,
        isUser: false,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
    }, 1000);

    // Focus input after sending
    setTimeout(() => {
      inputRef.current?.focus();
    }, 100);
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
              Contact Lens
            </h1>
            <div className="hidden md:flex items-center text-sm text-gray-500 dark:text-gray-400">
              {/* <span className={`flex items-center ${savedMemoryFull ? "text-orange-500" : "text-green-500"}`}>
                {savedMemoryFull ? "Saved memory full" : "Memory available"}
                {savedMemoryFull ? null : <Check size={16} className="ml-1" />}
              </span> */}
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
                <div className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer">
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
          {messages.map((message) => (
            <div key={message.id} className="flex mb-6 w-full">
              <div
                className={`max-w-[90%] px-4 py-2 rounded-lg ${
                  message.isUser
                    ? "bg-blue-500 text-white ml-auto"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-white"
                }`}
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
                placeholder="Ask anything"
                className="w-full py-3 pl-4 pr-12 bg-gray-100 dark:bg-gray-700 rounded-lg resize-none overflow-hidden focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800 dark:text-white"
                rows={1}
                style={{ minHeight: "56px" }}
              />
              <div className="absolute right-2 flex gap-2">
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  className={`p-2 rounded-md ${
                    inputValue.trim()
                      ? "text-blue-500 hover:bg-gray-200 dark:hover:bg-gray-700"
                      : "text-gray-400"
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