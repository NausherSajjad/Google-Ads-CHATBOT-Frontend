"use client";
import { ArrowUp } from 'lucide-react';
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
  LogOut,
  Menu
} from "lucide-react";
import { useAuthProtection } from '@/lib/auth';
import { 
  getUserData, 
  clearAllData, 
  getCurrentChat, 
  queryChatMessage, 
  resetCurrentChat,
  createNewChat,
  saveCurrentChat,
  getChatHistory,
  ChatHistoryItem
} from '@/lib/api';

interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  isLoading?: boolean;
}

export default function Dashboard() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [savedMemoryFull, setSavedMemoryFull] = useState(true);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [currentChat, setCurrentChat] = useState<any>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [chatHistory, setChatHistory] = useState<{
    today: ChatHistoryItem[];
    week: ChatHistoryItem[];
    month: ChatHistoryItem[];
  }>({
    today: [],
    week: [],
    month: []
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  
  const [isDesktop, setIsDesktop] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);


useEffect(() => {
  const checkDesktop = () => setIsDesktop(window.innerWidth >= 768);
  checkDesktop();
  
  // Mark initial load as complete after a short delay
  const timer = setTimeout(() => {
    setIsInitialLoad(false);
  }, 100);
  
  window.addEventListener('resize', checkDesktop);
  return () => {
    window.removeEventListener('resize', checkDesktop);
    clearTimeout(timer);
  };
}, []);


const inputBarStyle: React.CSSProperties = {
  ...((isDesktop && !isInitialLoad)
    ? (messages.length > 0 
        ? { 
            top: 'auto', 
            bottom: '0', 
            marginBottom: '2vh'
          } 
        : { 
            top: '35%', 
            bottom: 'auto', 
            marginBottom: '0'
          }   
      )
    : { 
        top: 'auto', 
        bottom: '0', 
        marginBottom: '2vh'
      }),
  opacity: isInitialLoad ? 0 : 1,
  transform: isInitialLoad ? 'translateY(20px)' : 'translateY(0)',
  transition: 'all 0.3s ease-in-out'
};
  

  // Protect this route - redirect to login if not authenticated
  useAuthProtection();

  // Fetch chat history
  const fetchChatHistory = async () => {
    try {
      const [today, week, month] = await Promise.all([
        getChatHistory('today'),
        getChatHistory('week'),
        getChatHistory('month')
      ]);
      setChatHistory({ today, week, month });
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    }
  };

  // Handle chat selection
  useEffect(() => {
    const handleChatSelect = (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail && customEvent.detail.chatId) {
        const chatId = customEvent.detail.chatId;
        
        // Find the chat in history
        const allChats = [...chatHistory.today, ...chatHistory.week, ...chatHistory.month];
        const chatMessages = allChats.filter(item => item.chat_id === chatId);
        
        if (chatMessages.length > 0) {
          // Sort messages by timestamp
          chatMessages.sort((a, b) => {
            const dateA = new Date(`${a.date} ${a.time}`);
            const dateB = new Date(`${b.date} ${b.time}`);
            return dateA.getTime() - dateB.getTime();
          });

          // Convert to message format
          const formattedMessages: ChatMessage[] = chatMessages.flatMap(item => [
            {
              id: `${item.chat_id}-${item.date}-${item.time}-user`,
              content: item.query,
              isUser: true,
              timestamp: new Date(`${item.date} ${item.time}`)
            },
            {
              id: `${item.chat_id}-${item.date}-${item.time}-bot`,
              content: item.answer,
              isUser: false,
              timestamp: new Date(`${item.chat_id}-${item.date}-${item.time}-bot`)
            }
          ]);

          // Set current chat and messages
          const firstMessage = chatMessages[0];
          const chatDate = new Date(`${firstMessage.date} ${firstMessage.time}`);
          
          setCurrentChat({
            chat_id: chatId,
            title: firstMessage.chat_title,
            created_at: chatDate.toISOString()
          });
          setMessages(formattedMessages);
          saveCurrentChat({
            chat_id: chatId,
            title: firstMessage.chat_title,
            created_at: chatDate.toISOString()
          });
        }
      }
    };

    const handleNewChat = async (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail && customEvent.detail.chatData) {
        try {
          // Clear current messages and chat
          setMessages([]);
          setCurrentChat(null);
          resetCurrentChat();
          
          // Create new chat
          const chatData = await createNewChat();
          setCurrentChat(chatData);
          saveCurrentChat(chatData);
        } catch (error) {
          console.error("Failed to create new chat:", error);
        }
      }
    };

    window.addEventListener('chat-selected', handleChatSelect);
    window.addEventListener('new-chat-created', handleNewChat);
    
    return () => {
      window.removeEventListener('chat-selected', handleChatSelect);
      window.removeEventListener('new-chat-created', handleNewChat);
    };
  }, [chatHistory]);

  // Initial fetch of chat history
  useEffect(() => {
    fetchChatHistory();
  }, []);

  // Create new chat after login
  useEffect(() => {
    const initializeNewChat = async () => {
      if (!isInitialized) {
        try {
          setIsInitialized(true);
          // Clear any existing chat data
          resetCurrentChat();
          // Create new chat
          const chatData = await createNewChat();
          setCurrentChat(chatData);
          saveCurrentChat(chatData);
          setMessages([]);
        } catch (error) {
          console.error("Failed to create new chat:", error);
        }
      }
    };

    initializeNewChat();
  }, [isInitialized]);

  // Handle user logout
  const handleLogout = () => {
    clearAllData();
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

  // Add scroll listener for navbar border
  useEffect(() => {
    const chatDiv = chatContainerRef.current;
    if (!chatDiv) return;
    const handleScroll = () => {
      setIsScrolled(chatDiv.scrollTop > 0);
    };
    chatDiv.addEventListener('scroll', handleScroll);
    return () => chatDiv.removeEventListener('scroll', handleScroll);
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

    const chatId = currentChat?.chat_id;
    if (!chatId) {
      console.error("No active chat found");
      return;
    }

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputValue,
      isUser: true,
      timestamp: new Date(),
    };

    const userInput = inputValue;
    setInputValue("");
    setMessages((prev) => [...prev, userMessage]);
    
    const loadingMessageId = (Date.now() + 1).toString();
    setMessages((prev) => [...prev, {
      id: loadingMessageId,
      content: "Thinking...",
      isUser: false,
      isLoading: true,
      timestamp: new Date(),
    }]);
    
    setIsProcessing(true);
    
    try {
      const response = await queryChatMessage(chatId, userInput);
      
      setMessages((prev) => prev.filter(msg => msg.id !== loadingMessageId));
      setMessages((prev) => [...prev, {
        id: (Date.now() + 2).toString(),
        content: response.answer,
        isUser: false,
        timestamp: new Date(),
      }]);

      // Refresh chat history after new message
      await fetchChatHistory();
      
      // Dispatch event to update sidebar
      window.dispatchEvent(new CustomEvent('chat-updated'));
    } catch (error) {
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

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) setSidebarOpen(true);
      else setSidebarOpen(false);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-[#262626]"> 
    
      <Sidebar isOpen={isMobile ? sidebarOpen : true} onClose={() => setSidebarOpen(false)} />

      <main className="flex flex-col flex-1 overflow-hidden">
        {/* Navbar*/}
        <nav className={`relative flex items-center justify-between px-4 py-2 bg-white dark:bg-[#262626] min-h-[56px] transition-all duration-200 ${
          isScrolled ? 'border-b border-gray-200 dark:border-[#2e2e2e]' : ''
        }`}>
          {/* Left: Hamburger for mobile */}
          <div className="flex items-center min-w-[48px]">
            {isMobile && (
              <button
                className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 mr-2"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open sidebar"
              >
                <Menu size={22} className="text-gray-500 dark:text-gray-400" />
              </button>
            )}
          </div>

            {/* <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center w-full pointer-events-none">
            {currentChat && messages.length > 0 ? (
              <>
                <h1 className="text-lg font-semibold text-gray-800 dark:text-white truncate max-w-[90vw] text-center pointer-events-auto">
                  {currentChat.title}
                </h1>
                <span className="hidden md:block text-xs text-gray-500 dark:text-gray-400 mt-0.5 pointer-events-auto">
                  {new Date(currentChat.created_at).toLocaleDateString()}
                </span>
              </>
            ) : (
              <button
                className="text-lg font-semibold text-black dark:text-white pointer-events-auto bg-transparent border-none p-0 m-0 focus:outline-none"
                onClick={() => router.push('/plans')}
                tabIndex={0}
                type="button"
              >
                Get Plus
              </button>
            )}
          </div> */}

          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center w-full pointer-events-none">
  {currentChat && messages.length > 0 && messages.some(msg => !msg.isUser) ? (
    <>
      <h1 className="text-lg font-semibold text-gray-800 dark:text-white truncate max-w-[90vw] text-center pointer-events-auto">
        {currentChat.title}
      </h1>
      <span className="hidden md:block text-xs text-gray-500 dark:text-gray-400 mt-0.5 pointer-events-auto">
        {new Date(currentChat.created_at).toLocaleDateString()}
      </span>
    </>
  ) : (
    <button
      className="text-lg font-semibold text-black dark:text-white pointer-events-auto bg-transparent border-none p-0 m-0 focus:outline-none"
      onClick={() => router.push('/plans')}
      tabIndex={0}
      type="button"
    >
      Get Plus
    </button>
  )}
</div>


          {/* Right: More menu */}
          <div className="flex items-center min-w-[40px] justify-end space-x-2 relative">
            <button 
              ref={moreButtonRef}
              onClick={toggleMoreMenu}
              className="p-1 rounded-md hover:bg-gray-100 dark:hover:bg-[#2e2e2e]"
            >
              <MoreHorizontal
                size={16}
                className="text-gray-500 dark:text-gray-400"
              />
            </button>

            {/* More Options Menu (Dropdown/Modal) */}
            {showMoreMenu && (
              <div 
                ref={moreMenuRef}
                className="absolute right-0 -top-2 bg-white dark:bg-[#2e2e2e] shadow-lg rounded-lg py-1 w-48 z-10 border border-gray-200 dark:border-[#262626]"
               >
                <div className="px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer">
                  <Search size={15} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-800 dark:text-white">Explore Contact Lens</span>
                </div>
                <div className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer">
                  <Wrench size={15} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-[14px] text-gray-800 dark:text-white">Customize Contact Lens</span>
                </div>
                <div 
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer"
                  onClick={handleSettingsClick}
                >
                  <Settings size={15} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-800 dark:text-white">Settings</span>
                </div>
                <div 
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer"
                  onClick={() => router.push('/plans')}
                >
                  <Upload size={15} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-800 dark:text-white">Upgrade Plan</span>
                </div>
                <div 
                  className="px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center cursor-pointer"
                  onClick={handleLogout}
                >
                  <LogOut size={15} className="mr-3 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-800 dark:text-white">Log out</span>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Chat Container */}
        <div
          ref={chatContainerRef}
          className="flex-1 overflow-y-auto p-4 scroll-smooth w-full pb-40"
        >
          {/* Display messages */}
           <div className="max-w-3xl mx-auto w-full">
          {/* {messages.map((message) => (
            <div key={message.id} className="flex mb-4 w-full">
              <div
                className={`max-w-[85%] md:max-w-[90%] px-3 py-2 rounded-lg ${
                  message.isUser
                    ? "bg-blue-500 text-white ml-auto"
                    : "bg-gray-100 dark:bg-[#2e2e2e] text-gray-800 dark:text-white"
                } ${message.isLoading ? "animate-pulse" : ""}`}
              >
                {message.content}
              </div>
            </div>
          ))} */}

          {messages.map((message) => (
  <div key={message.id} className="flex mb-4 w-full">
    <div
      className={`max-w-[85%] md:max-w-[90%] px-3 py-2 rounded-lg ${
        message.isUser
          ? "bg-gray-100 dark:bg-[#2e2e2e] text-gray-800 dark:text-white ml-auto"
          : "text-gray-800 dark:text-white"
      } ${message.isLoading ? "animate-pulse" : ""}`}
    >
           {message.isUser
        ? message.content
        : message.content.split('\n').map((line, idx) => (
            <p key={idx} className="mb-2 last:mb-0">{line}</p>
          ))}
    </div>
  </div>
))}  


          </div>
          <div ref={messagesEndRef} />

          {/* Scroll to bottom button */}
          {!isAtBottom && (
            <button
              onClick={scrollToBottom}
              className="fixed bottom-20 md:bottom-24 right-4 md:right-6 p-2 bg-white dark:bg-gray-800 rounded-full shadow-lg border border-gray-200 dark:border-gray-700 z-10"
            >
              <ArrowDown
                size={20}
                className="text-gray-500 dark:text-gray-400"
              />
            </button>
          )}
        </div>

        {/* Input Area */}
        {/* <div
          className="pointer-events-none w-full flex justify-center items-end min-h-[100px] md:min-h-[120px] absolute left-0 right-0 z-20"
          style={inputBarStyle}
        >
          <form
            onSubmit={handleSendMessage}
            className="w-full max-w-3xl mx-auto pointer-events-auto px-8"
          > */}

       {/* Input Area */}
<div
  className="pointer-events-none w-full flex justify-center items-end min-h-[100px] md:min-h-[120px] absolute left-0 right-0 z-20"
  style={inputBarStyle}
>
  <div className="w-full flex justify-center">
    <form
      onSubmit={handleSendMessage}
      className="w-full max-w-3xl pointer-events-auto"
      style={{ 
        marginLeft: isMobile ? '1rem' : '16rem',  // Sidebar width ke liye adjust
        marginRight: '1rem'
      }}
    >
            {/* <div className="relative flex items-center">
              <textarea
                ref={inputRef}
                value={inputValue}
                onChange={handleInput}
                onKeyDown={handleKeyDown}
                placeholder={currentChat ? "Type your message..." : "Click 'Contact Lens' in the sidebar to start a chat"}
                className="w-full py-8 pl-5 pr-14 bg-gray-100 dark:bg-[#40414f] rounded-3xl shadow-md border border-gray-300 dark:border-gray-600 resize-none overflow-hidden  text-gray-800 dark:text-white text-base md:text-lg transition-all duration-200"
                rows={1}
                style={{ minHeight: "100px", maxHeight: "250px" }}
                disabled={!currentChat || isProcessing}
              />
              <div className="absolute right-2 flex gap-2">
                <button
                  type="submit"
                  disabled={!inputValue.trim() || !currentChat || isProcessing}
                  className={`p-1.5 rounded-md ${
                    inputValue.trim() && currentChat && !isProcessing
                      ? "text-blue-500 hover:bg-gray-200 dark:hover:bg-gray-700"
                      : "text-gray-400 "
                  }`}
                >
                  <Send size={20} />
                </button>
              </div>
            </div> */}

<div className="relative flex items-center">
  <textarea
    ref={inputRef}
    value={inputValue}
    onChange={handleInput}
    onKeyDown={handleKeyDown}
    placeholder={
      currentChat
        ? "Type your message..."
        : "Click 'Contact Lens' in the sidebar to start a chat"
    }
    className="w-full py-5 pl-4 pr-14 bg-gray-100 dark:bg-[#2e2e2e] rounded-3xl shadow-md border border-gray-300 dark:border-gray-600 resize-none overflow-hidden text-gray-800 dark:text-white text-base md:text-[15px] transition-all duration-200"
    rows={1}
    style={{ minHeight: "100px", maxHeight: "250px" }}
    disabled={!currentChat || isProcessing}
  />
  <div className="absolute right-2 flex gap-2">
    <button
      type="submit"
      disabled={!inputValue.trim() || !currentChat || isProcessing}
      className={`p-2 rounded-full transition-colors duration-200 ${
        inputValue.trim() && currentChat && !isProcessing
          ? "bg-black text-white dark:bg-white dark:text-black hover:opacity-90"
          : "bg-black text-white dark:bg-white dark:text-black "
      }`}
    >
      <ArrowUp size={18} />
    </button>
  </div>
</div>

          </form>
        </div>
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