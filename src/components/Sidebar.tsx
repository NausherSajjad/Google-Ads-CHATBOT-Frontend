// import React, { useState, useEffect } from 'react';
// import { Menu, List, X, LucideIcon } from 'lucide-react';
// import { useRouter } from 'next/navigation';

// interface NavItem {
//   id: string;
//   title: string;
//   path?: string;
//   icon?: LucideIcon;
//   count?: number;
//   onClick?: () => void;
// }

// interface NavGroup {
//   label: string;
//   items: NavItem[];
// }

// interface SidebarProps {
//   className?: string;
//   isOpen?: boolean;
//   onClose?: () => void;
// }

// const Sidebar: React.FC<SidebarProps> = ({ className = "", isOpen = true, onClose }) => {
//   const [isMobile, setIsMobile] = useState(false);
//   const [isCreatingChat, setIsCreatingChat] = useState(false);
//   const router = useRouter();

//   // Handle responsive behavior
//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth < 768);
//     };
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   const handleNewChat = async (e: React.MouseEvent<HTMLAnchorElement>) => {
//     e.preventDefault();
    
//     if (isCreatingChat) return;
    
//     try {
//       setIsCreatingChat(true);
//       // For static version, just simulate loading
//       setTimeout(() => {
//         setIsCreatingChat(false);
//         // You can add any UI updates here if needed
//       }, 500);
//     } catch (error) {
//       console.error("Failed to create new chat:", error);
//     } finally {
//       setIsCreatingChat(false);
//     }
//   };

//   if (!isOpen && isMobile) {
//     return null;
//   }

//   const handleChatSelect = (chatId: string) => {
//     // For static version, you can add any UI updates here
//     console.log('Selected chat:', chatId);
//   };

//   // Static demo data
//   const recentNavItems: NavGroup[] = [
//     {
//       label: "Today",
//       items: [
//         {
//           id: "demo-chat-1",
//           title: "Demo Chat 1",
//           onClick: () => handleChatSelect("demo-chat-1")
//         },
//         {
//           id: "demo-chat-2", 
//           title: "Demo Chat 2",
//           onClick: () => handleChatSelect("demo-chat-2")
//         }
//       ]
//     },
//     {
//       label: "Previous 7 Days",
//       items: [
//         {
//           id: "demo-chat-3",
//           title: "Previous Week Chat",
//           onClick: () => handleChatSelect("demo-chat-3")
//         }
//       ]
//     },
//     {
//       label: "Previous 30 Days",
//       items: [
//         {
//           id: "demo-chat-4",
//           title: "Old Chat Example",
//           onClick: () => handleChatSelect("demo-chat-4")
//         }
//       ]
//     }
//   ];

//   const featuredNavItems: NavItem[] = [
//     { id: "contact-lens", title: "New Chat" },
//   ];

//   return (
//     <aside 
//       className={`fixed md:static inset-y-0 left-0 z-40 flex flex-col bg-white dark:bg-[#111111] h-full transition-all duration-300 ${
//         isOpen ? "w-64" : "w-0 md:w-16"
//       } ${className} border-r border-gray-200 dark:border-[#2e2e2e]`}
//       style={{ transitionProperty: 'width', overflow: isOpen ? 'visible' : 'hidden' }}
//     >
//       <div className="flex items-center justify-between p-4">
//         {isOpen && (
//           <span className="text-lg font-semibold text-gray-900 dark:text-white">Contact Lens</span>
//         )}
//         {/* Only show close button on mobile   */}
//         {isMobile && onClose && (
//           <button 
//             onClick={onClose}
//             className="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
//             aria-label="Close sidebar"
//           >
//             <X size={18} className="text-gray-500 dark:text-gray-400" />
//           </button>
//         )}
//       </div>

//       <div className="flex-1 overflow-y-auto">
//         {/* Featured Items */}
//         <nav className="px-2 py-3">
//           {isOpen ? (
//             <ul className="space-y-1">
//               {featuredNavItems.map((item) => (
//                 <li key={item.id}>
//                   <a 
//                     href={item.path || `#${item.id}`}
//                     onClick={item.id === "contact-lens" ? handleNewChat : undefined}
//                     className={`flex items-center justify-between px-3 py-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-200 ${isCreatingChat && item.id === "contact-lens" ? "opacity-70 cursor-wait" : "cursor-pointer"}`}
//                   >
//                     <span className="text-sm">{item.title}</span>
//                     {item.count !== undefined && (
//                       <span className="px-2 py-0.5 text-xs bg-gray-200 dark:bg-gray-700 rounded-md">
//                         {item.count}
//                       </span>
//                     )}
//                   </a>
//                 </li>
//               ))}
//             </ul>
//           ) : null}
//         </nav>

//         {/* Recent Conversation Groups */}
//         {isOpen && (
//           <div className="px-2 pb-4">
//             {recentNavItems.map((group, groupIndex) => (
//               <div key={groupIndex} className="mb-3">
//                 <h3 className="text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400 px-3 py-1.5">
//                   {group.label}
//                 </h3>
//                 {group.items.length > 0 ? (
//                   <ul className="space-y-0.5">
//                     {group.items.map((item) => (
//                       <li key={item.id}>
//                         <button
//                           onClick={item.onClick}
//                           className="w-full text-left flex items-center px-3 py-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 text-sm"
//                         >
//                           <span className="truncate">{item.title}</span>
//                         </button>
//                       </li>
//                     ))}
//                   </ul>
//                 ) : (
//                   <div className="px-3 py-1.5 text-sm text-gray-500 dark:text-gray-400">
//                     No chats found
//                   </div>
//                 )}
//               </div>
//             ))}
//           </div>
//         )}
//       </div>

//       {/* Upgrade plan section */}
//       <div className="p-3 mt-auto border-t border-gray-200 dark:border-[#2e2e2e]">
//         <button
//           onClick={() => router.push('/plans')}
//           className="w-full flex items-center space-x-2 hover:bg-gray-100 dark:hover:bg-gray-700 p-2 rounded-lg transition-colors duration-200"
//         >
//           <div className="p-1.5 bg-gradient-to-r from-purple-600 to-blue-500 rounded-lg">
//             <svg
//               xmlns="http://www.w3.org/2000/svg"
//               className="h-4 w-4 text-white"
//               fill="none"
//               viewBox="0 0 24 24"
//               stroke="currentColor"
//             >
//               <path
//                 strokeLinecap="round"
//                 strokeLinejoin="round"
//                 strokeWidth={2}
//                 d="M13 10V3L4 14h7v7l9-11h-7z"
//               />
//             </svg>
//           </div>
//           {isOpen && (
//             <div>
//               <h4 className="font-medium text-sm text-gray-900 dark:text-white">Upgrade plan</h4>
//               <p className="text-xs text-gray-500 dark:text-gray-400">More access to the best models</p>
//             </div>
//           )}
//         </button>
//       </div>
//     </aside>
//   );
// };

// export default Sidebar;




import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Home, 
  FileText, 
  Zap, 
  BarChart3, 
  Settings, 
  FolderOpen,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  MessageSquare
} from 'lucide-react';

interface NavItem {
  id: string;
  title: string;
  path?: string;
  icon: React.ComponentType<any>;
  count?: number;
  onClick?: () => void;
}

interface SidebarProps {
  className?: string;
  isOpen?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  className = "", 
  isOpen = true, 
  onToggle,
  onClose 
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [activeItem, setActiveItem] = useState('home');
  const router = useRouter();
  const handleItemClick = (itemId: string, path?: string) => {
  setActiveItem(itemId);
  
  // Navigate to different pages based on the item
  if (path) {
    router.push(path);
  } else {
    // Handle different navigation cases
    switch (itemId) {
      case 'home':
        router.push('/dashboard');
        break;
      case 'templates':
        router.push('/templates');
        break;
      case 'bulk-campaign':
        router.push('/bulk-campaign');
        break;
      case 'performance-dashboard':
        router.push('/performance-dashboard');
        break;
      case 'template-management':
        router.push('/template-management');
        break;
      case 'settings':
        router.push('/settings');
        break;
      default:
        console.log('Navigation for', itemId, 'not implemented yet');
    }
  }
  
  if (isMobile && onClose) {
    onClose();
  }
};

  // Handle responsive behavior
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);


  // Navigation items for Google Ads ChatBot
  const navigationItems: NavItem[] = [
    {
      id: 'home',
      title: 'Home',
      icon: Home,
      onClick: () => handleItemClick('home', '/dashboard')
    },
    {
      id: 'templates',
      title: 'Templates',
      icon: FileText,
      count: 12,
      onClick: () => handleItemClick('templates', '/template')
    },
    {
      id: 'bulk-campaign',
      title: 'Bulk Campaign',
      icon: Zap,
      count: 5,
      onClick: () => handleItemClick('nulk-campaign','/bulk-campaign')
    },
    {
      id: 'performance-dashboard',
      title: 'Performance Dashboard',
      icon: BarChart3,
      onClick: () => handleItemClick('performance-dashboard', '/performance-dashboard')
    },
    {
      id: 'template-management',
      title: 'Template Management',
      icon: FolderOpen,
      count: 8,
      onClick: () => handleItemClick('template-management', '/template-management')
    },
    // {
    //   id: 'settings',
    //   title: 'Settings',
    //   icon: Settings,
    //   onClick: () => handleItemClick('settings')
    // }
  ];

  if (!isOpen && isMobile) {
    return null;
  }

  return (
    <aside 
      className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-white shadow-lg transition-all duration-300 ease-in-out ${
        isOpen ? "w-64" : "w-0 md:w-16"
      } ${className}`}
      style={{ 
        transitionProperty: 'width',
        overflow: isOpen ? 'visible' : 'hidden'
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
        {isOpen && (
          <div className="flex items-center space-x-2">
            
            <span className="text-lg font-semibold text-gray-900">Google Ads Bot</span>
          </div>
        )}
        
        {/* Desktop toggle button */}
        {!isMobile && onToggle && (
          <button 
            onClick={onToggle}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Toggle sidebar"
          >
            {isOpen ? (
              <ChevronLeft size={18} className="text-gray-500" />
            ) : (
              <ChevronRight size={18} className="text-gray-500" />
            )}
          </button>
        )}

        {/* Mobile close button */}
        {isMobile && onClose && (
          <button 
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
            aria-label="Close sidebar"
          >
            <X size={18} className="text-gray-500" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="px-3">
          <ul className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeItem === item.id;
              
              return (
                <li key={item.id}>
                  <button
                    onClick={item.onClick}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive 
                        ? 'bg-blue-50 text-blue-700 border border-blue-200' 
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                    title={!isOpen ? item.title : undefined}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon 
                        size={18} 
                        className={`${isActive ? 'text-blue-600' : 'text-gray-500'} flex-shrink-0`} 
                      />
                      {isOpen && (
                        <span className="truncate">{item.title}</span>
                      )}
                    </div>
                    {isOpen && item.count !== undefined && (
                      <span className={`px-2 py-0.5 text-xs rounded-full flex-shrink-0 ${
                        isActive 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {item.count}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Bottom User Section */}
      {/* {isOpen && (
        <div className="border-t border-gray-200 p-3">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-white text-sm font-medium">U</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                User Account
              </p>
              <p className="text-xs text-gray-500 truncate">
                user@example.com
              </p>
            </div>
          </div>
        </div>
      )} */}
    </aside>
  );
};

export default Sidebar;



