"use client";
import { ArrowUp } from 'lucide-react';
import React, { useState, useRef, useEffect } from "react";
import SettingsModal from "@/components/SettingsModal";
import Sidebar from "@/components/Sidebar"
import { useRouter } from "next/navigation";
import { 
  
  ArrowDown, 
   Bell ,
  Menu
} from "lucide-react";

interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  isLoading?: boolean;
}

interface UserInfo {
  email: string;
  name: string;
  user_id: string;
  google_user_id: string;
}

export default function Dashboard() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentChat, setCurrentChat] = useState<any>({
    chat_id: "demo-chat",
    title: "New Chat",
    created_at: new Date().toISOString()
  });

  // Helper to build per-account storage key
  const getChatStorageKey = () => {
    try {
      const mcc = localStorage.getItem('selectedCustomer') || '';
      const customer = localStorage.getItem('selectedSubAccount') || '';
      if (mcc && customer) return `chatMessages:${mcc}:${customer}`;
      if (mcc) return `chatMessages:${mcc}`;
      return 'chatMessages';
    } catch {
      return 'chatMessages';
    }
  };

  // Initial load for current account
  useEffect(() => {
    const key = getChatStorageKey();
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMessages(parsed.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })));
      } catch (error) {
        console.error('Error loading messages:', error);
      }
    } else {
      setMessages([]);
    }
  }, []);

  // Persist messages per account
  useEffect(() => {
    const key = getChatStorageKey();
    try {
      if (messages.length > 0) {
        localStorage.setItem(key, JSON.stringify(messages));
      } else {
        // Keep storage clean when empty thread
        localStorage.removeItem(key);
      }
    } catch {}
  }, [messages]);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const moreMenuRef = useRef<HTMLDivElement>(null);
  const moreButtonRef = useRef<HTMLButtonElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  
  const [isDesktop, setIsDesktop] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('googleUser');
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        setUserInfo(userData);
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
  }, []);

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
  position: 'fixed',
  // left: sidebarOpen ? '280px' : '0', 
  left:'0',
  right: '0',
  ...((isDesktop && !isInitialLoad)
    ? (messages.length > 0 
        ? { 
            bottom: '2vh',
            top: 'auto',
            transform: 'translateY(0)'
          } 
        : { 
            top: '50%',
            bottom: 'auto',
            transform: 'translateY(-50%)'
          }   
      )
    : { 
        top: 'auto', 
        bottom: '2vh',
        transform: 'translateY(0)'
      }),
  opacity: isInitialLoad ? 0 : 1,
  transition: 'all 0.3s ease-in-out',
  zIndex: 20
};
  // Handle logout
  // const handleLogout = () => {
  //   // Clear stored user data
  //   localStorage.removeItem('googleUser');
  //   localStorage.removeItem('selectedCustomer');
  //   localStorage.removeItem('selectedSubAccount');
  //   // Redirect to login
  //   router.push('/login');
  // };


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

  // React to account switch and new chat events
  useEffect(() => {
    const handleAccountChanged = () => {
      const key = getChatStorageKey();
      const saved = localStorage.getItem(key);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setMessages(parsed.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          })));
        } catch {
          setMessages([]);
        }
      } else {
        setMessages([]);
      }
      setCurrentChat({
        chat_id: `chat-${Date.now()}`,
        title: 'New Chat',
        created_at: new Date().toISOString()
      });
    };

    const handleNewChat = () => {
      const key = getChatStorageKey();
      try {
        localStorage.removeItem(key);
      } catch {}
      setMessages([]);
      setCurrentChat({
        chat_id: `chat-${Date.now()}`,
        title: 'New Chat',
        created_at: new Date().toISOString()
      });
    };

    window.addEventListener('accountChanged', handleAccountChanged);
    window.addEventListener('newChat', handleNewChat);
    return () => {
      window.removeEventListener('accountChanged', handleAccountChanged);
      window.removeEventListener('newChat', handleNewChat);
    };
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

 
const handleSendMessage = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!inputValue.trim() || isProcessing) return;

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
    
    const response = await fetch('http://127.0.0.1:8000/agent/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: userInput,
        mcc_id: localStorage.getItem('selectedCustomer'),
        customer_id: localStorage.getItem('selectedSubAccount')
      })
    });

    const data = await response.json();
    
    
    setMessages((prev) => prev.filter(msg => msg.id !== loadingMessageId));
    
   
    setMessages((prev) => [...prev, {
      id: (Date.now() + 2).toString(),
      content: data.response || "No response received",
      isUser: false,
      timestamp: new Date(),
    }]);
    
  } catch (error) {
    console.error('API Error:', error);
    
  
    setMessages((prev) => prev.filter(msg => msg.id !== loadingMessageId));
    

    setMessages((prev) => [...prev, {
      id: (Date.now() + 2).toString(),
      content: "Sorry, there was an error processing your request.",
      isUser: false,
      timestamp: new Date(),
    }]);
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

  // Auto resize textarea as user types (keep compact and scroll when long)
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const target = e.target;
    setInputValue(target.value);
    const maxHeightPx = 160;
    target.style.height = "auto";
    const nextHeight = Math.min(target.scrollHeight, maxHeightPx);
    target.style.height = `${nextHeight}px`;
    target.style.overflowY = target.scrollHeight > maxHeightPx ? "auto" : "hidden";
  };

  const toggleMoreMenu = () => {
    setShowMoreMenu(!showMoreMenu);
  };

  const handleSettingsClick = () => {
    setShowSettingsModal(true);
    setShowMoreMenu(false);
  };
// Handle notification click
const handleNotificationClick = () => {
  router.push('/notifications');
};
  return (
   <div className="flex h-screen overflow-hidden bg-white dark:bg-[#262626]">
  {/* Sidebar */}
  <Sidebar 
    isOpen={sidebarOpen} 
    onToggle={() => setSidebarOpen(!sidebarOpen)}
    onClose={() => setSidebarOpen(false)}
    onSettingsClick={() => setShowSettingsModal(true)} 

  />
  
  {sidebarOpen && (
    <div 
      className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
      onClick={() => setSidebarOpen(false)}
    />
  )}

      <main className="flex flex-col flex-1 overflow-hidden relative">
        

        <nav className={`relative flex items-center justify-between px-4 py-2 bg-white dark:bg-[#262626] min-h-[56px] transition-all duration-200 ${
  isScrolled ? 'border-b border-gray-200 dark:border-[#2e2e2e]' : ''
}`}>

<div className="flex items-center min-w-[48px]">
  <button
    onClick={() => setSidebarOpen(!sidebarOpen)}
    className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-[#2e2e2e] md:hidden"
  >
    <Menu size={20} className="text-gray-600 dark:text-gray-300" />
  </button>
</div>

<div className="flex-1 flex justify-center">
  <h1 className="text-lg font-semibold text-gray-800 dark:text-white">
    Google Ads ChatBot
  </h1>
  </div>

<div className="flex items-center min-w-[48px] justify-end">
  <button
    onClick={handleNotificationClick}
    className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-[#2e2e2e] transition-colors"
  >
    <Bell size={20} className="text-gray-600 dark:text-gray-300" />
  </button>
</div>

</nav>
    

        <div
  ref={chatContainerRef}
  className="flex-1 overflow-y-auto scroll-smooth w-full pb-[200px] md:pb-[180px]"
>
  {/* <div className={`max-w-3xl w-full transition-all duration-300 mx-auto px-4 ${
  sidebarOpen && isDesktop ? 'md:mr-[140px]' : ''
}`}> */}
<div className="max-w-3xl w-full transition-all duration-300 mx-auto px-4">
    {messages.map((message) => (
      <div key={message.id} className="flex mb-4 w-full">
        <div
          className={`max-w-[85%] md:max-w-[90%] px-3 py-2 rounded-lg break-words whitespace-pre-wrap ${
            message.isUser
              ? "bg-gray-100 dark:bg-[#2e2e2e] text-gray-800 dark:text-white ml-auto"
              : "text-gray-800 dark:text-white"
          } ${message.isLoading ? "animate-pulse" : ""}`}
        >
          {/* {message.isUser
            ? message.content
            : message.content.split('\n').map((line, idx) => (
                <p key={idx} className="mb-2 last:mb-0">{line}</p>
              ))} */}
              {message.isUser
  ? message.content
  : message.content.split('\n').map((line, idx) => {
      // Parse markdown bold
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={idx} className="mb-2 last:mb-0">
          {parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={i}>{part.slice(2, -2)}</strong>;
            }
            return part;
          })}
        </p>
      );
    })}
        </div>
      </div>
    ))}
  </div>
  <div ref={messagesEndRef} />
  
  {/* Scroll to bottom button */}
  {!isAtBottom && messages.length > 0 && (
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
  className="pointer-events-none"
  style={inputBarStyle}
>
  <div className={`w-full flex justify-center ${
    messages.length > 0 
      ? 'bg-gradient-to-t from-white via-white to-transparent dark:from-[#262626] dark:via-[#262626] pt-8 pb-4' 
      : ''
  }`}> */}
  <div
  className="pointer-events-none"
  style={inputBarStyle}
>
  <div className={`w-full flex justify-center ${
    messages.length > 0 
      ? 'bg-gradient-to-t from-white via-white to-transparent dark:from-[#262626] dark:via-[#262626] pt-12 pb-4' 
      : ''
  }`}>
    <div className="w-full max-w-3xl px-4">
      <form
        onSubmit={handleSendMessage}
        className="w-full pointer-events-auto"
      >
        <div className="relative flex items-center">
          <textarea
            ref={inputRef}
            value={inputValue}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="w-full mt-1 py-3 pl-4 pr-14 bg-gray-100 dark:bg-[#2e2e2e] rounded-3xl shadow-md border border-gray-300 dark:border-gray-600 resize-none overflow-auto text-gray-800 dark:text-white text-base md:text-[15px] transition-all duration-200"
            rows={1}
            style={{ minHeight: "48px", maxHeight: "160px" }}
            disabled={isProcessing}
          />
          <div className="absolute right-2 flex gap-2">
            <button
              type="submit"
              disabled={!inputValue.trim() || isProcessing}
              className={`p-2 rounded-full transition-colors duration-200 ${
                inputValue.trim() && !isProcessing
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