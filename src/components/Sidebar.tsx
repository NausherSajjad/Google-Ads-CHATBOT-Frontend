import React, { useState, useEffect } from 'react';
import { Menu, List, X, LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createNewChat, saveCurrentChat, resetCurrentChat } from '@/lib/api';

interface NavItem {
  id: string;
  title: string;
  path?: string;
  icon?: LucideIcon;
  count?: number;
}

interface SidebarProps {
  className?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

// Sample navigation data - replace with your actual data
const recentNavItems: NavGroup[] = [
  {
    label: "Today",
    items: [
      { id: "create-nextjs", title: "Create Next.js Project" },
    ]
  },
  {
    label: "Previous 7 Days",
    items: [
      { id: "api-integration", title: "API Integration and Storage" },
      { id: "logo-click", title: "Logo Click Navigation Path" },
      { id: "ai-integration", title: "AI Integration and Tools" },
      { id: "script-form", title: "Script Form Issue Explanation" },
      { id: "push-code", title: "Push code to main" },
      { id: "manage-py", title: "Manage.py file not found" },
    ]
  }
];

const featuredNavItems: NavItem[] = [
  { id: "contact-lens", title: "Contact Lens" },
  { id: "explore", title: "Explore Contact Lens" },
  { id: "library", title: "Library", count: 1 },
];

const Sidebar: React.FC<SidebarProps> = ({ className = "" }) => {
  const [isOpen, setIsOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [isCreatingChat, setIsCreatingChat] = useState(false);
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

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const handleNewChat = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    
    // If already creating a chat, don't trigger again
    if (isCreatingChat) return;
    
    try {
      setIsCreatingChat(true);
      
      // Clear any existing chat from localStorage first
      resetCurrentChat();
      
      // Dispatch a custom event to notify dashboard about the reset
      window.dispatchEvent(new CustomEvent('chat-reset'));
      
      // Then create the new chat
      const chatData = await createNewChat();
      saveCurrentChat(chatData);
      
      // Dispatch a custom event to notify dashboard about the new chat
      window.dispatchEvent(new CustomEvent('chat-created', { 
        detail: { chatId: chatData.chat_id } 
      }));
      
      // Navigate to dashboard to show the new chat
      // This forces a complete refresh of the dashboard
      router.push('/dashboard');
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
              {recentNavItems.map((group, groupIndex) => (
                <div key={groupIndex} className="mb-4">
                  <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 px-3 py-2">
                    {group.label}
                  </h3>
                  <ul className="space-y-1">
                    {group.items.map((item) => (
                      <li key={item.id}>
                        <Link 
                          href={item.path || `#${item.id}`}
                          className="flex items-center px-4 py-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
                        >
                          <span className="truncate">{item.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upgrade plan section */}
        {isOpen && (
          <div className="p-4 mt-auto border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2">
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
            </div>
          </div>
        )}
      </aside>
    </>
  );
};

export default Sidebar;