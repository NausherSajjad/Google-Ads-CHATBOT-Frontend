import React, { useState, useEffect } from 'react';
import { Menu, List, X, LucideIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface NavItem {
  id: string;
  title: string;
  path?: string;
  icon?: LucideIcon;
  count?: number;
  onClick?: () => void;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

interface SidebarProps {
  className?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ className = "", isOpen = true, onClose }) => {
  const [isMobile, setIsMobile] = useState(false);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const router = useRouter();

  // Handle responsive behavior
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleNewChat = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    
    if (isCreatingChat) return;
    
    try {
      setIsCreatingChat(true);
      // For static version, just simulate loading
      setTimeout(() => {
        setIsCreatingChat(false);
        // You can add any UI updates here if needed
      }, 500);
    } catch (error) {
      console.error("Failed to create new chat:", error);
    } finally {
      setIsCreatingChat(false);
    }
  };

  if (!isOpen && isMobile) {
    return null;
  }

  const handleChatSelect = (chatId: string) => {
    // For static version, you can add any UI updates here
    console.log('Selected chat:', chatId);
  };

  // Static demo data
  const recentNavItems: NavGroup[] = [
    {
      label: "Today",
      items: [
        {
          id: "demo-chat-1",
          title: "Demo Chat 1",
          onClick: () => handleChatSelect("demo-chat-1")
        },
        {
          id: "demo-chat-2", 
          title: "Demo Chat 2",
          onClick: () => handleChatSelect("demo-chat-2")
        }
      ]
    },
    {
      label: "Previous 7 Days",
      items: [
        {
          id: "demo-chat-3",
          title: "Previous Week Chat",
          onClick: () => handleChatSelect("demo-chat-3")
        }
      ]
    },
    {
      label: "Previous 30 Days",
      items: [
        {
          id: "demo-chat-4",
          title: "Old Chat Example",
          onClick: () => handleChatSelect("demo-chat-4")
        }
      ]
    }
  ];

  const featuredNavItems: NavItem[] = [
    { id: "contact-lens", title: "New Chat" },
  ];

  return (
    <aside 
      className={`fixed md:static inset-y-0 left-0 z-40 flex flex-col bg-white dark:bg-[#111111] h-full transition-all duration-300 ${
        isOpen ? "w-64" : "w-0 md:w-16"
      } ${className} border-r border-gray-200 dark:border-[#2e2e2e]`}
      style={{ transitionProperty: 'width', overflow: isOpen ? 'visible' : 'hidden' }}
    >
      <div className="flex items-center justify-between p-4">
        {isOpen && (
          <span className="text-lg font-semibold text-gray-900 dark:text-white">Contact Lens</span>
        )}
        {/* Only show close button on mobile   */}
        {isMobile && onClose && (
          <button 
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
            aria-label="Close sidebar"
          >
            <X size={18} className="text-gray-500 dark:text-gray-400" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Featured Items */}
        <nav className="px-2 py-3">
          {isOpen ? (
            <ul className="space-y-1">
              {featuredNavItems.map((item) => (
                <li key={item.id}>
                  <a 
                    href={item.path || `#${item.id}`}
                    onClick={item.id === "contact-lens" ? handleNewChat : undefined}
                    className={`flex items-center justify-between px-3 py-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-200 ${isCreatingChat && item.id === "contact-lens" ? "opacity-70 cursor-wait" : "cursor-pointer"}`}
                  >
                    <span className="text-sm">{item.title}</span>
                    {item.count !== undefined && (
                      <span className="px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 rounded-md">
                        {item.count}
                      </span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </nav>

        {/* Recent Conversation Groups */}
        {isOpen && (
          <div className="px-2 pb-4">
            {recentNavItems.map((group, groupIndex) => (
              <div key={groupIndex} className="mb-3">
                <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 px-3 py-1.5">
                  {group.label}
                </h3>
                {group.items.length > 0 ? (
                  <ul className="space-y-0.5">
                    {group.items.map((item) => (
                      <li key={item.id}>
                        <button
                          onClick={item.onClick}
                          className="w-full text-left flex items-center px-3 py-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm"
                        >
                          <span className="truncate">{item.title}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-3 py-1.5 text-sm text-gray-500 dark:text-gray-400">
                    No chats found
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Upgrade plan section */}
      <div className="p-3 mt-auto border-t border-gray-200 dark:border-[#2e2e2e]">
        <button
          onClick={() => router.push('/plans')}
          className="w-full flex items-center space-x-2 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors duration-200"
        >
          <div className="p-1.5 bg-gradient-to-r from-purple-600 to-blue-500 rounded-lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-white"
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
          {isOpen && (
            <div>
              <h4 className="font-medium text-sm text-gray-900 dark:text-white">Upgrade plan</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400">More access to the best models</p>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;