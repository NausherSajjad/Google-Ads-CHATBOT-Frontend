import React, { useState, useEffect } from 'react';
import { Menu, List, X, LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createNewChat, saveCurrentChat, resetCurrentChat, getChatHistory, ChatHistoryItem } from '@/lib/api';

interface NavItem {
  id: string;
  title: string;
  path?: string;
  icon?: LucideIcon;
  count?: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

interface ChatGroup {
  chat_id: string;
  title: string;
  messages: ChatHistoryItem[];
}

interface SidebarProps {
  className?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ className = "" }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const [chatHistory, setChatHistory] = useState<{
    today: ChatHistoryItem[];
    week: ChatHistoryItem[];
    month: ChatHistoryItem[];
  }>({
    today: [],
    week: [],
    month: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Handle responsive behavior
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth < 768) {
        setIsOpen(false);
      } else {
        setIsOpen(true);
      }
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Fetch chat history
  const fetchChatHistory = async () => {
    try {
      setIsLoading(true);
      const [today, week, month] = await Promise.all([
        getChatHistory('today'),
        getChatHistory('week'),
        getChatHistory('month')
      ]);
      setChatHistory({ today, week, month });
    } catch (error) {
      console.error('Failed to fetch chat history:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Initial fetch and setup event listener for chat updates
  useEffect(() => {
    fetchChatHistory();

    const handleChatUpdate = async () => {
      await fetchChatHistory();
    };

    window.addEventListener('chat-updated', handleChatUpdate);
    return () => {
      window.removeEventListener('chat-updated', handleChatUpdate);
    };
  }, []);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleNewChat = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    
    if (isCreatingChat) return;
    
    try {
      setIsCreatingChat(true);
      // Clear any existing chat data
      resetCurrentChat();
      // Create new chat
      const chatData = await createNewChat();
      // Dispatch event to notify dashboard about the new chat
      window.dispatchEvent(new CustomEvent('new-chat-created', { 
        detail: { chatData } 
      }));
    } catch (error) {
      console.error("Failed to create new chat:", error);
    } finally {
      setIsCreatingChat(false);
    }
  };

  // Mobile sidebar toggle button
  const MobileToggle = () => (
    <button 
      onClick={toggleSidebar}
      className="fixed bottom-4 left-4 z-50 p-3 bg-white dark:bg-gray-800 rounded-full shadow-lg md:hidden"
      aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
    >
      {isOpen ? <X size={20} /> : <Menu size={20} />}
    </button>
  );

  if (!isOpen && isMobile) {
    return <MobileToggle />;
  }

  // Helper function to group chats by chat_id and sort by timestamp
  const groupChats = (items: ChatHistoryItem[]): ChatGroup[] => {
    const chatGroups = new Map<string, ChatGroup>();
    
    items.forEach(item => {
      if (!chatGroups.has(item.chat_id)) {
        chatGroups.set(item.chat_id, {
          chat_id: item.chat_id,
          title: item.chat_title,
          messages: []
        });
      }
      chatGroups.get(item.chat_id)?.messages.push(item);
    });

    // Sort messages within each chat by timestamp
    chatGroups.forEach(group => {
      group.messages.sort((a, b) => {
        const dateA = new Date(`${a.date} ${a.time}`);
        const dateB = new Date(`${b.date} ${b.time}`);
        return dateA.getTime() - dateB.getTime();
      });
    });

    return Array.from(chatGroups.values());
  };

  const handleChatSelect = (chatId: string) => {
    // Dispatch event to notify dashboard about chat selection
    window.dispatchEvent(new CustomEvent('chat-selected', { 
      detail: { chatId } 
    }));
  };

  const recentNavItems: NavGroup[] = [
    {
      label: "Today",
      items: groupChats(chatHistory.today).map(group => ({
        id: group.chat_id,
        title: group.title,
        onClick: () => handleChatSelect(group.chat_id)
      }))
    },
    {
      label: "Previous 7 Days",
      items: groupChats(chatHistory.week).map(group => ({
        id: group.chat_id,
        title: group.title,
        onClick: () => handleChatSelect(group.chat_id)
      }))
    },
    {
      label: "Previous 30 Days",
      items: groupChats(chatHistory.month).map(group => ({
        id: group.chat_id,
        title: group.title,
        onClick: () => handleChatSelect(group.chat_id)
      }))
    }
  ];

  const featuredNavItems: NavItem[] = [
    { id: "contact-lens", title: "Contact Lens" },
    { id: "explore", title: "Explore Contact Lens" },
    { id: "library", title: "Library", count: 1 },
  ];

  return (
    <>
      {isMobile && <MobileToggle />}
      <aside 
        className={`flex flex-col bg-gray-50 dark:bg-black h-full transition-all duration-300 ${
          isOpen ? "w-64" : "w-0 md:w-16"
        } ${className} border-r border-gray-200 dark:border-gray-700`}
      >
        <div className="flex items-center justify-between p-4">
          {isOpen && (
            <span className="text-lg font-semibold dark:text-white">Contact Lens</span>
          )}
          <button 
            onClick={toggleSidebar}
            className={`p-1 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 ${!isOpen && "mx-auto"}`}
            aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
          >
            <Menu size={20} className="text-gray-500 dark:text-gray-400" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Featured Items */}
          <nav className="px-2 py-4">
            {isOpen ? (
              <ul className="space-y-1">
                {featuredNavItems.map((item) => (
                  <li key={item.id}>
                    <a 
                      href={item.path || `#${item.id}`}
                      onClick={item.id === "contact-lens" ? handleNewChat : undefined}
                      className={`flex items-center justify-between px-4 py-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 ${isCreatingChat && item.id === "contact-lens" ? "opacity-70 cursor-wait" : "cursor-pointer"}`}
                    >
                      <span>{item.title}</span>
                      {item.count !== undefined && (
                        <span className="px-2 py-1 text-xs bg-gray-200 dark:bg-gray-700 rounded-md">
                          {item.count}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="space-y-2">
                {featuredNavItems.map((item) => (
                  <li key={item.id} className="flex justify-center">
                    <a 
                      href={item.path || `#${item.id}`}
                      onClick={item.id === "contact-lens" ? handleNewChat : undefined}
                      className={`p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 ${isCreatingChat && item.id === "contact-lens" ? "opacity-70 cursor-wait" : "cursor-pointer"}`}
                      title={item.title}
                    >
                      {item.icon ? (
                        <item.icon size={20} className="text-gray-500 dark:text-gray-400" />
                      ) : (
                        <span className="w-6 h-6 flex items-center justify-center text-sm">
                          {item.title.charAt(0)}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </nav>

          {/* Recent Conversation Groups */}
          {isOpen && (
            <div className="px-2 pb-4">
              {isLoading ? (
                <div className="text-center py-4 text-gray-500 dark:text-gray-400">
                  Loading chat history...
                </div>
              ) : (
                recentNavItems.map((group, groupIndex) => (
                  <div key={groupIndex} className="mb-4">
                    <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 px-3 py-2">
                      {group.label}
                    </h3>
                    {group.items.length > 0 ? (
                      <ul className="space-y-1">
                        {group.items.map((item) => (
                          <li key={item.id}>
                            <button
                              onClick={item.onClick}
                              className="w-full text-left flex items-center px-4 py-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
                            >
                              <span className="truncate">{item.title}</span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                        No chats found
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Upgrade plan section */}
        <div className="p-4 mt-auto border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={() => router.push('/plans')}
            className="w-full flex items-center space-x-2 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors duration-200"
          >
            <div className="p-2 bg-gradient-to-r from-purple-600 to-blue-500 rounded-lg">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">Upgrade plan</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">More access to the best models</p>
            </div>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;