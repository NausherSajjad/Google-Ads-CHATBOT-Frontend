// // import React, { useState, useEffect,useRef } from 'react';
// // import { useRouter } from 'next/navigation';
// // import { 
// //   Home, 
// //   FileText, 
// //   Zap, 
// //   BarChart3, 
// //   Settings, 
// //   FolderOpen,
// //   Menu,
// //   X,
// //   ChevronLeft,
// //   ChevronRight,
// //   MessageSquare,
// //   User,
// //   LogOut,
// //   ChevronDown,
// //   ChevronUp
// // } from 'lucide-react';

// // interface UserInfo {
// //   email: string;
// //   name: string;
// //   user_id: string;
// //   google_user_id: string;
// // }

// // interface SidebarProps {
// //   className?: string;
// //   isOpen?: boolean;
// //   onToggle?: () => void;
// //   onClose?: () => void;
// //   onSettingsClick?: () => void; 
// // }

// // interface NavItem {
// //   id: string;
// //   title: string;
// //   path?: string;
// //   icon: React.ComponentType<any>;
// //   count?: number;
// //   onClick?: () => void;
// // }

// // const Sidebar: React.FC<SidebarProps> = ({ 
// //   className = "", 
// //   isOpen = true, 
// //   onToggle,
// //   onClose ,
// //    onSettingsClick
// // }) => {
// //   const [isMobile, setIsMobile] = useState(false);
// //   const [activeItem, setActiveItem] = useState('home');

// // const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
// // const [showUserMenu, setShowUserMenu] = useState(false);
// // const userMenuRef = useRef<HTMLDivElement>(null);
// //   const router = useRouter();

// //   // Function to determine active item based on current path
// //   const getActiveItemFromPath = (pathname: string): string => {
// //     if (pathname === '/dashboard') return 'home';
// //     if (pathname === '/template') return 'templates';
// //     if (pathname === '/bulk-campaign') return 'bulk-campaign';
// //     if (pathname === '/performance-dashboard') return 'performance-dashboard';
// //     if (pathname === '/template-management') return 'template-management';
// //     if (pathname === '/settings') return 'settings';
// //     return 'home'; // default
// //   };

// //   // Set active item based on current route on component mount
// //   useEffect(() => {
// //     const currentPath = window.location.pathname;
// //     const activeId = getActiveItemFromPath(currentPath);
// //     setActiveItem(activeId);
// //   }, []);

// //   const handleItemClick = (itemId: string, path?: string) => {
// //   setActiveItem(itemId);
  
// //   // Navigate to different pages based on the item
// //   if (path) {
// //     router.push(path);
// //   } else {
// //     // Handle different navigation cases
// //     switch (itemId) {
// //       case 'home':
// //         router.push('/dashboard');
// //         break;
// //       case 'create-template':
// //         router.push('/template');
// //         break;
// //       case 'bulk-campaign':
// //         router.push('/bulk-campaign');
// //         break;
// //       case 'performance-dashboard':
// //         router.push('/performance-dashboard');
// //         break;
// //       case 'template-management':
// //         router.push('/template-management');
// //         break;
// //       case 'settings':
// //         router.push('/settings');
// //         break;
// //       default:
// //         console.log('Navigation for', itemId, 'not implemented yet');
// //     }
// //   }
  
// //   if (isMobile && onClose) {
// //     onClose();
// //   }
// // };
// //   // Add this useEffect after existing useEffects
// // useEffect(() => {
// //   const storedUser = localStorage.getItem('googleUser');
// //   if (storedUser) {
// //     try {
// //       const userData = JSON.parse(storedUser);
// //       setUserInfo(userData);
// //     } catch (error) {
// //       console.error('Error parsing user data:', error);
// //     }
// //   }
// // }, []);
// // // Add this useEffect after the user data loading useEffect
// // useEffect(() => {
// //   const handleClickOutside = (event: MouseEvent) => {
// //     if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
// //       setShowUserMenu(false);
// //     }
// //   };

// //   document.addEventListener("mousedown", handleClickOutside);
// //   return () => document.removeEventListener("mousedown", handleClickOutside);
// // }, []);
// //   // Handle responsive behavior
// //   useEffect(() => {
// //     const checkMobile = () => {
// //       setIsMobile(window.innerWidth < 768);
// //     };
// //     checkMobile();
// //     window.addEventListener('resize', checkMobile);
// //     return () => window.removeEventListener('resize', checkMobile);
// //   }, []);
// //   // Add these handler functions after existing handler functions
// // const handleLogout = () => {
// //   localStorage.removeItem('googleUser');
// //   localStorage.removeItem('selectedCustomer');
// //   localStorage.removeItem('selectedSubAccount');
// //   router.push('/login');
// //   setShowUserMenu(false);
// // };

// // const handleSettingsClick = () => {
// //   if (onSettingsClick) {
// //     onSettingsClick();
// //   }
// //   setShowUserMenu(false);
// // };

// //   // Navigation items for Google Ads ChatBot
// //   const navigationItems: NavItem[] = [
// //     {
// //       id: 'home',
// //       title: 'Home',
// //       icon: Home,
// //       onClick: () => handleItemClick('home', '/dashboard')
// //     },
// //     {
// //       id: 'templates',
// //       title: 'Create Template',
// //       icon: FileText,
// //       onClick: () => handleItemClick('templates', '/template')
// //     },
// //     {
// //       id: 'bulk-campaign',
// //       title: 'Bulk Campaign',
// //       icon: Zap,
// //       onClick: () => handleItemClick('bulk-campaign','/bulk-campaign')
// //     },
// //     {
// //       id: 'performance-dashboard',
// //       title: 'Performance Dashboard',
// //       icon: BarChart3,
// //       onClick: () => handleItemClick('performance-dashboard', '/performance-dashboard')
// //     },
// //     {
// //       id: 'template-management',
// //       title: 'Template Management',
// //       icon: FolderOpen,
// //       onClick: () => handleItemClick('template-management', '/template-management')
// //     },
// //     // {
// //     //   id: 'settings',
// //     //   title: 'Settings',
// //     //   icon: Settings,
// //     //   onClick: () => handleItemClick('settings')
// //     // }
// //   ];

// //   if (!isOpen && isMobile) {
// //     return null;
// //   }

// //   return (
// //     <aside 
// //       className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-white shadow-lg transition-all duration-300 ease-in-out ${
// //         isOpen ? "w-64" : "w-0 md:w-16"
// //       } ${className}`}
// //       style={{ 
// //         transitionProperty: 'width',
// //         overflow: isOpen ? 'visible' : 'hidden'
// //       }}
// //     >
// //       {/* Header */}
// //       <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
// //         {isOpen && (
// //           <div className="flex items-center space-x-2">
            
// //             <span className="text-lg font-semibold text-gray-900">Google Ads Bot</span>
// //           </div>
// //         )}
        
// //         {/* Desktop toggle button */}
// //         {!isMobile && onToggle && (
// //           <button 
// //             onClick={onToggle}
// //             className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
// //             aria-label="Toggle sidebar"
// //           >
// //             {isOpen ? (
// //               <ChevronLeft size={18} className="text-gray-500" />
// //             ) : (
// //               <ChevronRight size={18} className="text-gray-500" />
// //             )}
// //           </button>
// //         )}

// //         {/* Mobile close button */}
// //         {isMobile && onClose && (
// //           <button 
// //             onClick={onClose}
// //             className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
// //             aria-label="Close sidebar"
// //           >
// //             <X size={18} className="text-gray-500" />
// //           </button>
// //         )}
// //       </div>

// //       {/* Navigation */}
// //       <div className="flex-1 overflow-y-auto py-4">
// //         <nav className="px-3">
// //           <ul className="space-y-2">
// //             {navigationItems.map((item) => {
// //               const Icon = item.icon;
// //               const isActive = activeItem === item.id;
              
// //               return (
// //                 <li key={item.id}>
// //                   <button
// //                     onClick={item.onClick}
// //                     className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
// //                       isActive 
// //                         ? 'bg-blue-50 text-blue-700 border border-blue-200' 
// //                         : 'text-gray-700 hover:bg-gray-50'
// //                     }`}
// //                     title={!isOpen ? item.title : undefined}
// //                   >
// //                     <div className="flex items-center space-x-3">
// //                       <Icon 
// //                         size={18} 
// //                         className={`${isActive ? 'text-blue-600' : 'text-gray-500'} flex-shrink-0`} 
// //                       />
// //                       {isOpen && (
// //                         <span className="truncate">{item.title}</span>
// //                       )}
// //                     </div>
// //                     {isOpen && item.count !== undefined && (
// //                       <span className={`px-2 py-0.5 text-xs rounded-full flex-shrink-0 ${
// //                         isActive 
// //                           ? 'bg-blue-100 text-blue-700' 
// //                           : 'bg-gray-100 text-gray-600'
// //                       }`}>
// //                         {item.count}
// //                       </span>
// //                     )}
// //                   </button>
// //                 </li>
// //               );
// //             })}
// //           </ul>
// //         </nav>
// //       </div>

// // {/* User Profile Section */}
// // {isOpen && (
// //   <div className="border-t border-gray-200 p-3 relative" ref={userMenuRef}>
// //     <button
// //       onClick={() => setShowUserMenu(!showUserMenu)}
// //       className="w-full flex items-center justify-between hover:bg-gray-50 p-2 rounded-lg transition-colors"
// //     >
// //       <div className="flex items-center space-x-3">
// //         <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
// //           <span className="text-white text-sm font-medium">
// //             {userInfo?.name ? userInfo.name.charAt(0).toUpperCase() : "U"}
// //           </span>
// //         </div>
// //         <div className="flex-1 min-w-0">
// //           <p className="text-sm font-medium text-gray-900 truncate">
// //             {userInfo?.name || "User Account"}
// //           </p>
// //           <p className="text-xs text-gray-500 truncate">
// //             {userInfo?.email || "user@example.com"}
// //           </p>
// //         </div>
// //       </div>
// //       {showUserMenu ? 
// //         <ChevronUp size={16} className="text-gray-400" /> : 
// //         <ChevronDown size={16} className="text-gray-400" />
// //       }
// //     </button>

// //     {/* User Menu Dropdown */}
// //     {showUserMenu && (
// //       <div className="absolute bottom-full left-3 right-3 mb-2 bg-white shadow-lg rounded-lg py-2 border border-gray-200 z-50">
// //         {/* MCC ID */}
// //         {localStorage.getItem('selectedCustomer') && (
// //           <div className="px-4 py-2 border-b border-gray-100">
// //             <p className="text-xs text-gray-500">MCC ID</p>
// //             <p className="text-sm text-gray-800 font-mono">
// //               {localStorage.getItem('selectedCustomer')}
// //             </p>
// //           </div>
// //         )}
        
// //         {/* Customer ID */}
// //         {localStorage.getItem('selectedSubAccount') && (
// //           <div className="px-4 py-2 border-b border-gray-100">
// //             <p className="text-xs text-gray-500">Customer ID</p>
// //             <p className="text-sm text-gray-800 font-mono">
// //               {localStorage.getItem('selectedSubAccount')}
// //             </p>
// //           </div>
// //         )}
        
// //         {/* Settings */}
// //         <button
// //           onClick={handleSettingsClick}
// //           className="w-full px-4 py-2 hover:bg-gray-50 flex items-center text-left"
// //         >
// //           <Settings size={16} className="mr-3 text-gray-500" />
// //           <span className="text-sm text-gray-800">Settings</span>
// //         </button>
        
// //         {/* Logout */}
// //         <button
// //           onClick={handleLogout}
// //           className="w-full px-4 py-2 hover:bg-red-50 flex items-center text-left"
// //         >
// //           <LogOut size={16} className="mr-3 text-red-500" />
// //           <span className="text-sm text-red-600">Log out</span>
// //         </button>
// //       </div>
// //     )}
// //   </div>
// // )}
// //     </aside>
// //   );
// // };

// // export default Sidebar; 


// import React, { useState, useEffect, useRef } from 'react';
// import Link from 'next/link';
// import { usePathname, useRouter } from 'next/navigation';
// import { 
//   Home, 
//   FileText, 
//   Zap, 
//   BarChart3, 
//   Settings, 
//   FolderOpen,
//   Menu,
//   X,
//   ChevronLeft,
//   ChevronRight,
//   MessageSquare,
//   User,
//   LogOut,
//   ChevronDown,
//   ChevronUp,
//   Building,
//   Users
// } from 'lucide-react';

// interface UserInfo {
//   email: string;
//   name: string;
//   user_id: string;
//   google_user_id: string;
// }

// interface Account {
//   customer_id: string;
//   name?: string;
// }

// interface SidebarProps {
//   className?: string;
//   isOpen?: boolean;
//   onToggle?: () => void;
//   onClose?: () => void;
//   onSettingsClick?: () => void; 
// }

// interface NavItem {
//   id: string;
//   title: string;
//   path?: string;
//   icon: React.ComponentType<any>;
//   count?: number;
//   onClick?: () => void;
// }

// const Sidebar: React.FC<SidebarProps> = ({ 
//   className = "", 
//   isOpen = true, 
//   onToggle,
//   onClose,
//   onSettingsClick
// }) => {
//   const [isMobile, setIsMobile] = useState(false);
//   const pathname = usePathname();
//   const [activeItem, setActiveItem] = useState('home');
//   const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
//   const [showUserMenu, setShowUserMenu] = useState(false);
  
//   // Account selection states
//   const [customerIds, setCustomerIds] = useState<string[]>([]);
//   const [subAccounts, setSubAccounts] = useState<Account[]>([]);
//   const [selectedCustomer, setSelectedCustomer] = useState<string>('');
//   const [selectedSubAccount, setSelectedSubAccount] = useState<string>('');
//   const [loadingAccounts, setLoadingAccounts] = useState(false);
//   const [loadingSubAccounts, setLoadingSubAccounts] = useState(false);
  
//   const userMenuRef = useRef<HTMLDivElement>(null);
//   const router = useRouter();

//   // Function to determine active item based on current path
//   const getActiveItemFromPath = (pathname: string): string => {
//     if (pathname === '/dashboard') return 'home';
//     if (pathname === '/template') return 'templates';
//     if (pathname === '/bulk-campaign') return 'bulk-campaign';
//     if (pathname === '/performance-dashboard') return 'performance-dashboard';
//     if (pathname === '/template-management') return 'template-management';
//     if (pathname === '/settings') return 'settings';
//     return 'home';
//   };

//   // Update active item when the route changes
//   useEffect(() => {
//     if (!pathname) return;
//     setActiveItem(getActiveItemFromPath(pathname));
//   }, [pathname]);

//   const handleItemClick = (itemId: string) => {
//     setActiveItem(itemId);
//     if (isMobile && onClose) {
//       onClose();
//     }
//   };

//   // Prefetch common routes for faster transitions
//   useEffect(() => {
//     try {
//       router.prefetch('/dashboard');
//       router.prefetch('/template');
//       router.prefetch('/bulk-campaign');
//       router.prefetch('/performance-dashboard');
//       router.prefetch('/template-management');
//     } catch {}
//   }, [router]);

//   // Load user data and existing selections
//   // Capture OAuth query params (if backend redirected with them) before reading localStorage
//   useEffect(() => {
//     try {
//       const params = new URLSearchParams(window.location.search);
//       const email = params.get('email');
//       const name = params.get('name');
//       const user_id = params.get('user_id');
//       if (email && name && user_id) {
//         localStorage.setItem('googleUser', JSON.stringify({ email, name, user_id }));
//       }
//     } catch (e) {
//       // ignore
//     }
//   }, []);

//   useEffect(() => {
//     const storedUser = localStorage.getItem('googleUser');
//     if (storedUser) {
//       try {
//         const userData = JSON.parse(storedUser);
//         setUserInfo(userData);
//       } catch (error) {
//         console.error('Error parsing user data:', error);
//       }
//     }

//     // Load existing selections
//     const savedCustomer = localStorage.getItem('selectedCustomer');
//     const savedSubAccount = localStorage.getItem('selectedSubAccount');
    
//     if (savedCustomer) setSelectedCustomer(savedCustomer);
//     if (savedSubAccount) setSelectedSubAccount(savedSubAccount);
//   }, []);

//   // Fetch customer IDs when user info is available
//   useEffect(() => {
//     if (userInfo?.email) {
//       fetchCustomerIds();
//     }
//   }, [userInfo]);

//   // Fetch sub accounts when customer is selected
//   useEffect(() => {
//     if (selectedCustomer && userInfo?.email) {
//       fetchSubAccounts();
//     }
//   }, [selectedCustomer, userInfo]);

//   const fetchCustomerIds = async () => {
//     if (!userInfo?.email) return;
    
//     setLoadingAccounts(true);
//     try {
//       const res = await fetch(`http://127.0.0.1:8000/ads/accounts?email=${userInfo.email}`);
//       const data = await res.json();

//       // If backend returns user details, persist for consistency
//       if (data?.user && (!localStorage.getItem('googleUser'))) {
//         try {
//           const { id, name } = data.user;
//           localStorage.setItem('googleUser', JSON.stringify({ email: userInfo.email, name, user_id: id }));
//         } catch {}
//       }

    
//       const normalizedAccounts: string[] = Array.isArray(data?.accounts)
//         ? (data.accounts as any[])
//             .map((a) => {
//               if (typeof a === 'string') return a;
//               if (a && typeof a === 'object') return a.customer_id || a.id || '';
//               return '';
//             })
//             .filter((v) => Boolean(v))
//         : [];

//       setCustomerIds(normalizedAccounts);
//     } catch (error) {
//       console.error('Error fetching customer IDs:', error);
//     } finally {
//       setLoadingAccounts(false);
//     }
//   };

//   const fetchSubAccounts = async () => {
//     if (!userInfo?.email || !selectedCustomer) return;
    
//     setLoadingSubAccounts(true);
//     try {
//       const res = await fetch(`http://127.0.0.1:8000/ads/list-managed-accounts?user_email=${userInfo.email}&mcc_id=${selectedCustomer}`);
//       const data = await res.json();
//       // Keep original behavior: backend response unchanged for this API
//       setSubAccounts(data.accounts || []);
//     } catch (error) {
//       console.error('Error fetching sub accounts:', error);
//     } finally {
//       setLoadingSubAccounts(false);
//     }
//   };

//   const handleCustomerChange = (customerId: string) => {
//     setSelectedCustomer(customerId);
//     setSelectedSubAccount(''); // Reset sub account selection
//     localStorage.setItem('selectedCustomer', customerId);
//     localStorage.removeItem('selectedSubAccount');
//   };

//   const handleSubAccountChange = (subAccountId: string) => {
//     const cleanId = subAccountId.replace('customers/', '');
//     setSelectedSubAccount(cleanId);
//     localStorage.setItem('selectedSubAccount', cleanId);
//   };

//   // Handle responsive behavior
//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth < 768);
//     };
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   // Click outside handler for user menu
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
//         setShowUserMenu(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleLogout = () => {
//     localStorage.removeItem('googleUser');
//     localStorage.removeItem('selectedCustomer');
//     localStorage.removeItem('selectedSubAccount');
//     router.push('/login');
//     setShowUserMenu(false);
//   };

//   const handleSettingsClick = () => {
//     if (onSettingsClick) {
//       onSettingsClick();
//     }
//     setShowUserMenu(false);
//   };

//   // Navigation items for Google Ads ChatBot
//   const navigationItems: NavItem[] = [
//     {
//       id: 'home',
//       title: 'Home',
//       icon: Home,
//       onClick: () => handleItemClick('home'),
//       path: '/dashboard'
//     },
//     {
//       id: 'templates',
//       title: 'Create Template',
//       icon: FileText,
//       onClick: () => handleItemClick('templates'),
//       path: '/template'
//     },
//     {
//       id: 'bulk-campaign',
//       title: 'Bulk Campaign',
//       icon: Zap,
//       onClick: () => handleItemClick('bulk-campaign'),
//       path: '/bulk-campaign'
//     },
//     {
//       id: 'performance-dashboard',
//       title: 'Performance Dashboard',
//       icon: BarChart3,
//       onClick: () => handleItemClick('performance-dashboard'),
//       path: '/performance-dashboard'
//     },
//     {
//       id: 'template-management',
//       title: 'Template Management',
//       icon: FolderOpen,
//       onClick: () => handleItemClick('template-management'),
//       path: '/template-management'
//     }
//   ];

//   if (!isOpen && isMobile) {
//     return null;
//   }

//   return (
//     <aside 
//       className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-white shadow-lg transition-all duration-300 ease-in-out ${
//         isOpen ? "w-64" : "w-0 md:w-16"
//       } ${className}`}
//       style={{ 
//         transitionProperty: 'width',
//         overflow: isOpen ? 'visible' : 'hidden'
//       }}
//     >
//       {/* Header */}
//       <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
//         {isOpen && (
//           <div className="flex items-center space-x-2">
//             <span className="text-lg font-semibold text-gray-900">Google Ads Bot</span>
//           </div>
//         )}
        
//         {/* Desktop toggle button */}
//         {!isMobile && onToggle && (
//           <button 
//             onClick={onToggle}
//             className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
//             aria-label="Toggle sidebar"
//           >
//             {isOpen ? (
//               <ChevronLeft size={18} className="text-gray-500" />
//             ) : (
//               <ChevronRight size={18} className="text-gray-500" />
//             )}
//           </button>
//         )}

//         {/* Mobile close button */}
//         {isMobile && onClose && (
//           <button 
//             onClick={onClose}
//             className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
//             aria-label="Close sidebar"
//           >
//             <X size={18} className="text-gray-500" />
//           </button>
//         )}
//       </div>



//       {/* Navigation */}
//       <div className="flex-1 overflow-y-auto py-4">
//         <nav className="px-3">
//           <ul className="space-y-2">
//             {navigationItems.map((item) => {
//               const Icon = item.icon;
//               const isActive = activeItem === item.id;
              
//               return (
//                 <li key={item.id}>
//                   <Link href={item.path || '#'} prefetch onClick={item.onClick} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
//                       isActive 
//                         ? 'bg-blue-50 text-blue-700 border border-blue-200' 
//                         : 'text-gray-700 hover:bg-gray-50'
//                     }`} title={!isOpen ? item.title : undefined}>
//                     <div className="flex items-center space-x-3">
//                       <Icon 
//                         size={18} 
//                         className={`${isActive ? 'text-blue-600' : 'text-gray-500'} flex-shrink-0`} 
//                       />
//                       {isOpen && (
//                         <span className="truncate">{item.title}</span>
//                       )}
//                     </div>
//                     {isOpen && item.count !== undefined && (
//                       <span className={`px-2 py-0.5 text-xs rounded-full flex-shrink-0 ${
//                         isActive 
//                           ? 'bg-blue-100 text-blue-700' 
//                           : 'bg-gray-100 text-gray-600'
//                       }`}>
//                         {item.count}
//                       </span>
//                     )}
//                   </Link>
//                 </li>
//               );
//             })}
//           </ul>
//         </nav>
//       </div>

//       {/* User Profile Section */}
//       {isOpen && (
//         <div className="border-t border-gray-200 p-3 relative" ref={userMenuRef}>
//           <button
//             onClick={() => setShowUserMenu(!showUserMenu)}
//             className="w-full flex items-center justify-between hover:bg-gray-50 p-2 rounded-lg transition-colors"
//           >
//             <div className="flex items-center space-x-3">
//               <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
//                 <span className="text-white text-sm font-medium">
//                   {userInfo?.name ? userInfo.name.charAt(0).toUpperCase() : "U"}
//                 </span>
//               </div>
//               <div className="flex-1 min-w-0">
//                 <p className="text-sm font-medium text-gray-900 truncate">
//                   {userInfo?.name || "User Account"}
//                 </p>
//                 <p className="text-xs text-gray-500 truncate">
//                   {userInfo?.email || "user@example.com"}
//                 </p>
//               </div>
//             </div>
//             {showUserMenu ? 
//               <ChevronUp size={16} className="text-gray-400" /> : 
//               <ChevronDown size={16} className="text-gray-400" />
//             }
//           </button>

//           {/* User Menu Dropdown */}
//           {showUserMenu && (
//             <div className="absolute bottom-full left-3 right-3 mb-2 bg-white shadow-lg rounded-lg py-2 border border-gray-200 z-50">
//               {/* Account Selection Section */}
//               <div className="px-4 py-2 border-b border-gray-100">
//                 <p className="text-xs text-gray-500 mb-2">Select Account</p>
                
//                 {/* MCC Dropdown */}
//                 <select 
//                   className="w-full border border-gray-300 rounded px-2 py-1 text-xs mb-2"
//                   value={selectedCustomer}
//                   onChange={(e) => handleCustomerChange(e.target.value)}
//                   disabled={loadingAccounts}
//                 >
//                   <option value="">
//                     {loadingAccounts ? 'Loading...' : 'Select MCC Account'}
//                   </option>
//                   {customerIds.map((id) => (
//                     <option key={id} value={id}>{id}</option>
//                   ))}
//                 </select>
                
//                 {/* Sub Account Dropdown */}
//                 {selectedCustomer && (
//                   <select 
//                     className="w-full border border-gray-300 rounded px-2 py-1 text-xs"
//                     value={selectedSubAccount}
//                     onChange={(e) => handleSubAccountChange(e.target.value)}
//                     disabled={loadingSubAccounts}
//                   >
//                     <option value="">
//                       {loadingSubAccounts ? 'Loading...' : 'Select Customer Account'}
//                     </option>
//                     {subAccounts.map((account, index) => (
//                       <option 
//                         key={account?.customer_id || index} 
//                         value={account.customer_id?.replace('customers/', '')}
//                         className={
//                           selectedSubAccount === account.customer_id.replace('customers/', '') 
//                             ? 'bg-blue-100 text-blue-800' 
//                             : ''
//                         }
//                       >
//                         {account.name || account.customer_id}
//                       </option>
//                     ))}
//                   </select>
//                 )}
//               </div>

//               {/* Current Selection Display */}
//               {(selectedCustomer || selectedSubAccount) && (
//                 <div className="px-4 py-2 border-b border-gray-100 bg-blue-50">
//                   <p className="text-xs text-blue-600 mb-1">Current Selection:</p>
//                   {selectedCustomer && (
//                     <div className="mb-1">
//                       <p className="text-xs text-gray-500">MCC ID</p>
//                       <p className="text-sm text-blue-800 font-mono">{selectedCustomer}</p>
//                     </div>
//                   )}
//                   {selectedSubAccount && (
//                     <div>
//                       <p className="text-xs text-gray-500">Customer ID</p>
//                       <p className="text-sm text-blue-800 font-mono">{selectedSubAccount}</p>
//                     </div>
//                   )}
//                 </div>
//               )}
              
//               {/* Settings */}
//               <button
//                 onClick={handleSettingsClick}
//                 className="w-full px-4 py-2 hover:bg-gray-50 flex items-center text-left"
//               >
//                 <Settings size={16} className="mr-3 text-gray-500" />
//                 <span className="text-sm text-gray-800">Settings</span>
//               </button>
              
//               {/* Logout */}
//               <button
//                 onClick={handleLogout}
//                 className="w-full px-4 py-2 hover:bg-red-50 flex items-center text-left"
//               >
//                 <LogOut size={16} className="mr-3 text-red-500" />
//                 <span className="text-sm text-red-600">Log out</span>
//               </button>
//             </div>
//           )}
//         </div>
//       )}
//     </aside>
//   );
// };

// export default Sidebar;
///////////////////////////////////////////////////////////////




// import React, { useState, useEffect, useRef } from 'react';
// import Link from 'next/link';
// import { usePathname, useRouter } from 'next/navigation';
// import { 
//   Home, 
//   FileText, 
//   Zap, 
//   BarChart3, 
//   Settings, 
//   FolderOpen,
//   Menu,
//   X,
//   ChevronLeft,
//   ChevronRight,
//   MessageSquare,
//   User,
//   LogOut,
//   ChevronDown,
//   ChevronUp,
//   Building,
//   Users
// } from 'lucide-react';

// interface UserInfo {
//   email: string;
//   name: string;
//   user_id: string;
//   google_user_id: string;
// }

// interface Account {
//   customer_id: string;
//   name?: string;
// }

// interface SidebarProps {
//   className?: string;
//   isOpen?: boolean;
//   onToggle?: () => void;
//   onClose?: () => void;
//   onSettingsClick?: () => void; 
// }

// interface NavItem {
//   id: string;
//   title: string;
//   path?: string;
//   icon: React.ComponentType<any>;
//   count?: number;
//   onClick?: () => void;
// }

// const Sidebar: React.FC<SidebarProps> = ({ 
//   className = "", 
//   isOpen = true, 
//   onToggle,
//   onClose,
//   onSettingsClick
// }) => {
//   const [isMobile, setIsMobile] = useState(false);
//   const [mounted, setMounted] = useState(false);
//   const pathname = usePathname();
//   const [activeItem, setActiveItem] = useState('home');
//   const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
//   const [showUserMenu, setShowUserMenu] = useState(false);
  
//   // Account selection states
//   const [customerIds, setCustomerIds] = useState<string[]>([]);
//   const [subAccounts, setSubAccounts] = useState<Account[]>([]);
//   const [selectedCustomer, setSelectedCustomer] = useState<string>('');
//   const [selectedSubAccount, setSelectedSubAccount] = useState<string>('');
//   const [loadingAccounts, setLoadingAccounts] = useState(false);
//   const [loadingSubAccounts, setLoadingSubAccounts] = useState(false);
  
//   const userMenuRef = useRef<HTMLDivElement>(null);
//   const router = useRouter();

//   // Function to determine active item based on current path
//   const getActiveItemFromPath = (pathname: string): string => {
//     if (pathname === '/dashboard') return 'home';
//     if (pathname === '/template') return 'templates';
//     if (pathname === '/bulk-campaign') return 'bulk-campaign';
//     if (pathname === '/performance-dashboard') return 'performance-dashboard';
//     if (pathname === '/template-management') return 'template-management';
//     if (pathname === '/settings') return 'settings';
//     return 'home';
//   };

//   // Prevent hydration mismatch
//   useEffect(() => {
//     setMounted(true);
//   }, []);

//   // Update active item when the route changes
//   useEffect(() => {
//     if (!pathname) return;
//     setActiveItem(getActiveItemFromPath(pathname));
//   }, [pathname]);

//   const handleItemClick = (itemId: string) => {
//     setActiveItem(itemId);
//     if (isMobile && onClose) {
//       onClose();
//     }
//   };

//   // Prefetch common routes for faster transitions - FIX: Add try-catch and dependency array
//   useEffect(() => {
//     const prefetchRoutes = async () => {
//       try {
//         await Promise.all([
//           router.prefetch('/dashboard'),
//           router.prefetch('/template'),
//           router.prefetch('/bulk-campaign'),
//           router.prefetch('/performance-dashboard'),
//           router.prefetch('/template-management')
//         ]);
//       } catch (error) {
//         console.warn('Route prefetch failed:', error);
//       }
//     };
    
//     prefetchRoutes();
//   }, [router]); // Added router as dependency

//   // Load user data and existing selections - Fix hydration issues
//   useEffect(() => {
//     if (!mounted) return; // Wait for component to mount
    
//     try {
//       const params = new URLSearchParams(window.location.search);
//       const email = params.get('email');
//       const name = params.get('name');
//       const user_id = params.get('user_id');
//       if (email && name && user_id) {
//         localStorage.setItem('googleUser', JSON.stringify({ email, name, user_id }));
//       }
//     } catch (e) {
//       console.warn('Error parsing URL params:', e);
//     }
//   }, [mounted]); // Wait for mounted state

//   useEffect(() => {
//     if (!mounted) return; // Wait for component to mount
    
//     const loadStoredData = () => {
//       const storedUser = localStorage.getItem('googleUser');
//       if (storedUser) {
//         try {
//           const userData = JSON.parse(storedUser);
//           setUserInfo(userData);
//         } catch (error) {
//           console.error('Error parsing user data:', error);
//         }
//       }

//       // Load existing selections
//       const savedCustomer = localStorage.getItem('selectedCustomer');
//       const savedSubAccount = localStorage.getItem('selectedSubAccount');
      
//       if (savedCustomer) setSelectedCustomer(savedCustomer);
//       if (savedSubAccount) setSelectedSubAccount(savedSubAccount);
//     };

//     loadStoredData();
//   }, [mounted]); // Wait for mounted state

//   // FIX: Create fetchCustomerIds function with useCallback to prevent recreation
//   const fetchCustomerIds = React.useCallback(async () => {
//     if (!userInfo?.email) return;
    
//     setLoadingAccounts(true);
//     try {
//       const res = await fetch(`http://127.0.0.1:8000/ads/accounts?email=${userInfo.email}`);
//       const data = await res.json();

//       // If backend returns user details, persist for consistency
//       if (data?.user && (!localStorage.getItem('googleUser'))) {
//         try {
//           const { id, name } = data.user;
//           localStorage.setItem('googleUser', JSON.stringify({ email: userInfo.email, name, user_id: id }));
//         } catch (e) {
//           console.warn('Error storing user data:', e);
//         }
//       }

//       const normalizedAccounts: string[] = Array.isArray(data?.accounts)
//         ? (data.accounts as any[])
//             .map((a) => {
//               if (typeof a === 'string') return a;
//               if (a && typeof a === 'object') return a.customer_id || a.id || '';
//               return '';
//             })
//             .filter((v) => Boolean(v))
//         : [];

//       setCustomerIds(normalizedAccounts);
//     } catch (error) {
//       console.error('Error fetching customer IDs:', error);
//     } finally {
//       setLoadingAccounts(false);
//     }
//   }, [userInfo?.email]); // Added userInfo.email as dependency

//   // FIX: Create fetchSubAccounts function with useCallback
//   const fetchSubAccounts = React.useCallback(async () => {
//     if (!userInfo?.email || !selectedCustomer) return;
    
//     setLoadingSubAccounts(true);
//     try {
//       const res = await fetch(`http://127.0.0.1:8000/ads/list-managed-accounts?user_email=${userInfo.email}&mcc_id=${selectedCustomer}`);
//       const data = await res.json();
//       // Keep original behavior: backend response unchanged for this API
//       setSubAccounts(data.accounts || []);
//     } catch (error) {
//       console.error('Error fetching sub accounts:', error);
//     } finally {
//       setLoadingSubAccounts(false);
//     }
//   }, [userInfo?.email, selectedCustomer]); // Added dependencies

//   // Fetch customer IDs when user info is available
//   useEffect(() => {
//     if (userInfo?.email) {
//       fetchCustomerIds();
//     }
//   }, [userInfo?.email, fetchCustomerIds]); // Added fetchCustomerIds as dependency

//   // Fetch sub accounts when customer is selected
//   useEffect(() => {
//     if (selectedCustomer && userInfo?.email) {
//       fetchSubAccounts();
//     }
//   }, [selectedCustomer, userInfo?.email, fetchSubAccounts]); // Added fetchSubAccounts as dependency

//   const handleCustomerChange = (customerId: string) => {
//     setSelectedCustomer(customerId);
//     setSelectedSubAccount(''); // Reset sub account selection
//     localStorage.setItem('selectedCustomer', customerId);
//     localStorage.removeItem('selectedSubAccount');
//   };

//   const handleSubAccountChange = (subAccountId: string) => {
//     const cleanId = subAccountId.replace('customers/', '');
//     setSelectedSubAccount(cleanId);
//     localStorage.setItem('selectedSubAccount', cleanId);
//   };

//   // Handle responsive behavior
//   useEffect(() => {
//     const checkMobile = () => {
//       setIsMobile(window.innerWidth < 768);
//     };
    
//     checkMobile();
//     window.addEventListener('resize', checkMobile);
//     return () => window.removeEventListener('resize', checkMobile);
//   }, []);

//   // Click outside handler for user menu
//   useEffect(() => {
//     const handleClickOutside = (event: MouseEvent) => {
//       if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
//         setShowUserMenu(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);
//     return () => document.removeEventListener("mousedown", handleClickOutside);
//   }, []);

//   const handleLogout = () => {
//     localStorage.removeItem('googleUser');
//     localStorage.removeItem('selectedCustomer');
//     localStorage.removeItem('selectedSubAccount');
//     router.push('/login');
//     setShowUserMenu(false);
//   };

//   const handleSettingsClick = () => {
//     if (onSettingsClick) {
//       onSettingsClick();
//     }
//     setShowUserMenu(false);
//   };

//   // Navigation items for Google Ads ChatBot
//   const navigationItems: NavItem[] = [
//     {
//       id: 'home',
//       title: 'Home',
//       icon: Home,
//       onClick: () => handleItemClick('home'),
//       path: '/dashboard'
//     },
//     {
//       id: 'templates',
//       title: 'Create Template',
//       icon: FileText,
//       onClick: () => handleItemClick('templates'),
//       path: '/template'
//     },
//     {
//       id: 'bulk-campaign',
//       title: 'Bulk Campaign',
//       icon: Zap,
//       onClick: () => handleItemClick('bulk-campaign'),
//       path: '/bulk-campaign'
//     },
//     {
//       id: 'performance-dashboard',
//       title: 'Performance Dashboard',
//       icon: BarChart3,
//       onClick: () => handleItemClick('performance-dashboard'),
//       path: '/performance-dashboard'
//     },
//     {
//       id: 'template-management',
//       title: 'Template Management',
//       icon: FolderOpen,
//       onClick: () => handleItemClick('template-management'),
//       path: '/template-management'
//     }
//   ];

//   if (!isOpen && isMobile) {
//     return null;
//   }

//   return (
//     <aside 
//       className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-white shadow-lg transition-all duration-300 ease-in-out ${
//         isOpen ? "w-64" : "w-0 md:w-16"
//       } ${className}`}
//       style={{ 
//         transitionProperty: 'width',
//         overflow: isOpen ? 'visible' : 'hidden'
//       }}
//     >
//       {/* Header */}
//       <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
//         {isOpen && (
//           <div className="flex items-center space-x-2">
//             <span className="text-lg font-semibold text-gray-900">Google Ads Bot</span>
//           </div>
//         )}
        
//         {/* Desktop toggle button */}
//         {!isMobile && onToggle && (
//           <button 
//             onClick={onToggle}
//             className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
//             aria-label="Toggle sidebar"
//           >
//             {isOpen ? (
//               <ChevronLeft size={18} className="text-gray-500" />
//             ) : (
//               <ChevronRight size={18} className="text-gray-500" />
//             )}
//           </button>
//         )}

//         {/* Mobile close button */}
//         {isMobile && onClose && (
//           <button 
//             onClick={onClose}
//             className="p-1.5 rounded-md hover:bg-gray-100 transition-colors"
//             aria-label="Close sidebar"
//           >
//             <X size={18} className="text-gray-500" />
//           </button>
//         )}
//       </div>

//       {/* Navigation */}
//       <div className="flex-1 overflow-y-auto py-4">
//         <nav className="px-3">
//           <ul className="space-y-2">
//             {navigationItems.map((item) => {
//               const Icon = item.icon;
//               const isActive = activeItem === item.id;
              
//               return (
//                 <li key={item.id}>
//                   <Link 
//                     href={item.path || '#'} 
//                     prefetch 
//                     onClick={item.onClick} 
//                     className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
//                       isActive 
//                         ? 'bg-blue-50 text-blue-700 border border-blue-200' 
//                         : 'text-gray-700 hover:bg-gray-50'
//                     }`} 
//                     title={!isOpen ? item.title : undefined}
//                   >
//                     <div className="flex items-center space-x-3">
//                       <Icon 
//                         size={18} 
//                         className={`${isActive ? 'text-blue-600' : 'text-gray-500'} flex-shrink-0`} 
//                       />
//                       {isOpen && (
//                         <span className="truncate">{item.title}</span>
//                       )}
//                     </div>
//                     {isOpen && item.count !== undefined && (
//                       <span className={`px-2 py-0.5 text-xs rounded-full flex-shrink-0 ${
//                         isActive 
//                           ? 'bg-blue-100 text-blue-700' 
//                           : 'bg-gray-100 text-gray-600'
//                       }`}>
//                         {item.count}
//                       </span>
//                     )}
//                   </Link>
//                 </li>
//               );
//             })}
//           </ul>
//         </nav>
//       </div>

//       {/* User Profile Section */}
//       {isOpen && (
//         <div className="border-t border-gray-200 p-3 relative" ref={userMenuRef}>
//           <button
//             onClick={() => setShowUserMenu(!showUserMenu)}
//             className="w-full flex items-center justify-between hover:bg-gray-50 p-2 rounded-lg transition-colors"
//           >
//             <div className="flex items-center space-x-3">
//               <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
//                 <span className="text-white text-sm font-medium">
//                   {userInfo?.name ? userInfo.name.charAt(0).toUpperCase() : "U"}
//                 </span>
//               </div>
//               <div className="flex-1 min-w-0">
//                 <p className="text-sm font-medium text-gray-900 truncate">
//                   {userInfo?.name || "User Account"}
//                 </p>
//                 <p className="text-xs text-gray-500 truncate">
//                   {userInfo?.email || "user@example.com"}
//                 </p>
//               </div>
//             </div>
//             {showUserMenu ? 
//               <ChevronUp size={16} className="text-gray-400" /> : 
//               <ChevronDown size={16} className="text-gray-400" />
//             }
//           </button>

//           {/* User Menu Dropdown */}
//           {showUserMenu && (
//             <div className="absolute bottom-full left-3 right-3 mb-2 bg-white shadow-lg rounded-lg py-2 border border-gray-200 z-50">
//               {/* Account Selection Section */}
//               <div className="px-4 py-2 border-b border-gray-100">
//                 <p className="text-xs text-gray-500 mb-2">Select Account</p>
                
//                 {/* MCC Dropdown */}
//                 <select 
//                   className="w-full border border-gray-300 rounded px-2 py-1 text-xs mb-2"
//                   value={selectedCustomer}
//                   onChange={(e) => handleCustomerChange(e.target.value)}
//                   disabled={loadingAccounts}
//                 >
//                   <option value="">
//                     {loadingAccounts ? 'Loading...' : 'Select MCC Account'}
//                   </option>
//                   {customerIds.map((id) => (
//                     <option key={id} value={id}>{id}</option>
//                   ))}
//                 </select>
                
//                 {/* Sub Account Dropdown */}
//                 {selectedCustomer && (
//                   <select 
//                     className="w-full border border-gray-300 rounded px-2 py-1 text-xs"
//                     value={selectedSubAccount}
//                     onChange={(e) => handleSubAccountChange(e.target.value)}
//                     disabled={loadingSubAccounts}
//                   >
//                     <option value="">
//                       {loadingSubAccounts ? 'Loading...' : 'Select Customer Account'}
//                     </option>
//                     {subAccounts.map((account, index) => (
//                       <option 
//                         key={account?.customer_id || index} 
//                         value={account.customer_id?.replace('customers/', '') || ''}
//                         className={
//                           selectedSubAccount === account.customer_id?.replace('customers/', '') 
//                             ? 'bg-blue-100 text-blue-800' 
//                             : ''
//                         }
//                       >
//                         {account.name || account.customer_id}
//                       </option>
//                     ))}
//                   </select>
//                 )}
//               </div>

//               {/* Current Selection Display */}
//               {(selectedCustomer || selectedSubAccount) && (
//                 <div className="px-4 py-2 border-b border-gray-100 bg-blue-50">
//                   <p className="text-xs text-blue-600 mb-1">Current Selection:</p>
//                   {selectedCustomer && (
//                     <div className="mb-1">
//                       <p className="text-xs text-gray-500">MCC ID</p>
//                       <p className="text-sm text-blue-800 font-mono">{selectedCustomer}</p>
//                     </div>
//                   )}
//                   {selectedSubAccount && (
//                     <div>
//                       <p className="text-xs text-gray-500">Customer ID</p>
//                       <p className="text-sm text-blue-800 font-mono">{selectedSubAccount}</p>
//                     </div>
//                   )}
//                 </div>
//               )}
              
//               {/* Settings */}
//               <button
//                 onClick={handleSettingsClick}
//                 className="w-full px-4 py-2 hover:bg-gray-50 flex items-center text-left"
//               >
//                 <Settings size={16} className="mr-3 text-gray-500" />
//                 <span className="text-sm text-gray-800">Settings</span>
//               </button>
              
//               {/* Logout */}
//               <button
//                 onClick={handleLogout}
//                 className="w-full px-4 py-2 hover:bg-red-50 flex items-center text-left"
//               >
//                 <LogOut size={16} className="mr-3 text-red-500" />
//                 <span className="text-sm text-red-600">Log out</span>
//               </button>
//             </div>
//           )}
//         </div>
//       )}
//     </aside>
//   );
// };

// export default Sidebar;


/////



import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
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
  MessageSquare,
  User,
  LogOut,
  ChevronDown,
  ChevronUp,
  Building,
  Users
} from 'lucide-react';

interface UserInfo {
  email: string;
  name: string;
  user_id: string;
  google_user_id: string;
}

interface Account {
  customer_id: string;
  name?: string;
}

interface SidebarProps {
  className?: string;
  isOpen?: boolean;
  onToggle?: () => void;
  onClose?: () => void;
  onSettingsClick?: () => void; 
}

interface NavItem {
  id: string;
  title: string;
  path?: string;
  icon: React.ComponentType<any>;
  count?: number;
  onClick?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  className = "", 
  isOpen = true, 
  onToggle,
  onClose,
  onSettingsClick
}) => {
  const [isMobile, setIsMobile] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const [activeItem, setActiveItem] = useState('home');
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  
  // Account selection states
  const [customerIds, setCustomerIds] = useState<string[]>([]);
  const [subAccounts, setSubAccounts] = useState<Account[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [selectedSubAccount, setSelectedSubAccount] = useState<string>('');
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [loadingSubAccounts, setLoadingSubAccounts] = useState(false);
  
  const userMenuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Function to determine active item based on current path
  const getActiveItemFromPath = (pathname: string): string => {
    if (pathname === '/dashboard') return 'home';
    if (pathname === '/template') return 'templates';
    if (pathname === '/bulk-campaign') return 'bulk-campaign';
    if (pathname === '/performance-dashboard') return 'performance-dashboard';
    if (pathname === '/template-management') return 'template-management';
    if (pathname === '/settings') return 'settings';
    return 'home';
  };

  // Prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Update active item when the route changes
  useEffect(() => {
    if (!pathname) return;
    setActiveItem(getActiveItemFromPath(pathname));
  }, [pathname]);

  const handleItemClick = (itemId: string) => {
    setActiveItem(itemId);
    if (isMobile && onClose) {
      onClose();
    }
  };

  // Prefetch common routes for faster transitions - FIX: Add try-catch and dependency array
  useEffect(() => {
    const prefetchRoutes = async () => {
      try {
        await Promise.all([
          router.prefetch('/dashboard'),
          router.prefetch('/template'),
          router.prefetch('/bulk-campaign'),
          router.prefetch('/performance-dashboard'),
          router.prefetch('/template-management')
        ]);
      } catch (error) {
        console.warn('Route prefetch failed:', error);
      }
    };
    
    prefetchRoutes();
  }, [router]); // Added router as dependency

  // Load user data and existing selections - Fix hydration issues
  useEffect(() => {
    if (!mounted) return; // Wait for component to mount
    
    try {
      const params = new URLSearchParams(window.location.search);
      const email = params.get('email');
      const name = params.get('name');
      const user_id = params.get('user_id');
      if (email && name && user_id) {
        localStorage.setItem('googleUser', JSON.stringify({ email, name, user_id }));
      }
    } catch (e) {
      console.warn('Error parsing URL params:', e);
    }
  }, [mounted]); // Wait for mounted state

  useEffect(() => {
    if (!mounted) return; // Wait for component to mount
    
    const loadStoredData = () => {
      const storedUser = localStorage.getItem('googleUser');
      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUserInfo(userData);
        } catch (error) {
          console.error('Error parsing user data:', error);
        }
      }

      // Load existing selections
      const savedCustomer = localStorage.getItem('selectedCustomer');
      const savedSubAccount = localStorage.getItem('selectedSubAccount');
      
      if (savedCustomer) setSelectedCustomer(savedCustomer);
      if (savedSubAccount) setSelectedSubAccount(savedSubAccount);
    };

    loadStoredData();
  }, [mounted]); // Wait for mounted state

  // FIX: Create fetchCustomerIds function with useCallback to prevent recreation
  const fetchCustomerIds = React.useCallback(async () => {
    if (!userInfo?.email) return;
    
    setLoadingAccounts(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/ads/accounts?email=${userInfo.email}`);
      const data = await res.json();

      // If backend returns user details, persist for consistency
      if (data?.user && (!localStorage.getItem('googleUser'))) {
        try {
          const { id, name } = data.user;
          localStorage.setItem('googleUser', JSON.stringify({ email: userInfo.email, name, user_id: id }));
        } catch (e) {
          console.warn('Error storing user data:', e);
        }
      }

      const normalizedAccounts: string[] = Array.isArray(data?.accounts)
        ? (data.accounts as any[])
            .map((a) => {
              if (typeof a === 'string') return a;
              if (a && typeof a === 'object') return a.customer_id || a.id || '';
              return '';
            })
            .filter((v) => Boolean(v))
        : [];

      setCustomerIds(normalizedAccounts);
    } catch (error) {
      console.error('Error fetching customer IDs:', error);
    } finally {
      setLoadingAccounts(false);
    }
  }, [userInfo?.email]); // Added userInfo.email as dependency

  // FIX: Create fetchSubAccounts function with useCallback
  const fetchSubAccounts = React.useCallback(async () => {
    if (!userInfo?.email || !selectedCustomer) return;
    
    setLoadingSubAccounts(true);
    try {
      const res = await fetch(`http://127.0.0.1:8000/ads/list-managed-accounts?user_email=${userInfo.email}&mcc_id=${selectedCustomer}`);
      const data = await res.json();
      // Keep original behavior: backend response unchanged for this API
      setSubAccounts(data.accounts || []);
    } catch (error) {
      console.error('Error fetching sub accounts:', error);
    } finally {
      setLoadingSubAccounts(false);
    }
  }, [userInfo?.email, selectedCustomer]); // Added dependencies

  // Fetch customer IDs when user info is available
  useEffect(() => {
    if (userInfo?.email) {
      fetchCustomerIds();
    }
  }, [userInfo?.email, fetchCustomerIds]); // Added fetchCustomerIds as dependency

  // Fetch sub accounts when customer is selected
  useEffect(() => {
    if (selectedCustomer && userInfo?.email) {
      fetchSubAccounts();
    }
  }, [selectedCustomer, userInfo?.email, fetchSubAccounts]); // Added fetchSubAccounts as dependency

  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomer(customerId);
    setSelectedSubAccount(''); // Reset sub account selection
    localStorage.setItem('selectedCustomer', customerId);
    localStorage.removeItem('selectedSubAccount');
  };

  const handleSubAccountChange = (subAccountId: string) => {
    const cleanId = subAccountId.replace('customers/', '');
    setSelectedSubAccount(cleanId);
    localStorage.setItem('selectedSubAccount', cleanId);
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

  // Click outside handler for user menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('googleUser');
    localStorage.removeItem('selectedCustomer');
    localStorage.removeItem('selectedSubAccount');
    router.push('/login');
    setShowUserMenu(false);
  };

  const handleSettingsClick = () => {
    if (onSettingsClick) {
      onSettingsClick();
    }
    setShowUserMenu(false);
  };

  // Navigation items for Google Ads ChatBot
  const navigationItems: NavItem[] = [
    {
      id: 'home',
      title: 'Home',
      icon: Home,
      onClick: () => handleItemClick('home'),
      path: '/dashboard'
    },
    {
      id: 'templates',
      title: 'Create Template',
      icon: FileText,
      onClick: () => handleItemClick('templates'),
      path: '/template'
    },
    {
      id: 'bulk-campaign',
      title: 'Bulk Campaign',
      icon: Zap,
      onClick: () => handleItemClick('bulk-campaign'),
      path: '/bulk-campaign'
    },
    {
      id: 'performance-dashboard',
      title: 'Performance Dashboard',
      icon: BarChart3,
      onClick: () => handleItemClick('performance-dashboard'),
      path: '/performance-dashboard'
    },
    {
      id: 'template-management',
      title: 'Template Management',
      icon: FolderOpen,
      onClick: () => handleItemClick('template-management'),
      path: '/template-management'
    }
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
                  <Link 
                    href={item.path || '#'} 
                    prefetch 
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
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* User Profile Section */}
      {isOpen && (
        <div className="border-t border-gray-200 p-3 relative" ref={userMenuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="w-full flex items-center justify-between hover:bg-gray-50 p-2 rounded-lg transition-colors"
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                <span className="text-white text-sm font-medium">
                  {userInfo?.name ? userInfo.name.charAt(0).toUpperCase() : "U"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {userInfo?.name || "User Account"}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {userInfo?.email || "user@example.com"}
                </p>
              </div>
            </div>
            {showUserMenu ? 
              <ChevronUp size={16} className="text-gray-400" /> : 
              <ChevronDown size={16} className="text-gray-400" />
            }
          </button>

          {/* User Menu Dropdown */}
          {showUserMenu && (
            <div className="absolute bottom-full left-3 right-3 mb-2 bg-white shadow-lg rounded-lg py-2 border border-gray-200 z-50">
              {/* Account Selection Section */}
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs text-gray-500 mb-2">Select Account</p>
                
                {/* MCC Dropdown */}
                <select 
                  className="w-full border border-gray-300 rounded px-2 py-1 text-xs mb-2"
                  value={selectedCustomer}
                  onChange={(e) => handleCustomerChange(e.target.value)}
                  disabled={loadingAccounts}
                >
                  <option value="">
                    {loadingAccounts ? 'Loading...' : 'Select MCC Account'}
                  </option>
                  {customerIds.map((id) => (
                    <option key={id} value={id}>{id}</option>
                  ))}
                </select>
                
                {/* Sub Account Dropdown */}
                {selectedCustomer && (
                  <select 
                    className="w-full border border-gray-300 rounded px-2 py-1 text-xs"
                    value={selectedSubAccount}
                    onChange={(e) => handleSubAccountChange(e.target.value)}
                    disabled={loadingSubAccounts}
                  >
                    <option value="">
                      {loadingSubAccounts ? 'Loading...' : 'Select Customer Account'}
                    </option>
                    {subAccounts.map((account, index) => (
                      <option 
                        key={account?.customer_id || index} 
                        value={account.customer_id?.replace('customers/', '') || ''}
                        className={
                          selectedSubAccount === account.customer_id?.replace('customers/', '') 
                            ? 'bg-blue-100 text-blue-800' 
                            : ''
                        }
                      >
                        {account.name || account.customer_id}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Current Selection Display */}
              {(selectedCustomer || selectedSubAccount) && (
                <div className="px-4 py-2 border-b border-gray-100 bg-blue-50">
                  <p className="text-xs text-blue-600 mb-1">Current Selection:</p>
                  {selectedCustomer && (
                    <div className="mb-1">
                      <p className="text-xs text-gray-500">MCC ID</p>
                      <p className="text-sm text-blue-800 font-mono">{selectedCustomer}</p>
                    </div>
                  )}
                  {selectedSubAccount && (
                    <div>
                      <p className="text-xs text-gray-500">Customer ID</p>
                      <p className="text-sm text-blue-800 font-mono">{selectedSubAccount}</p>
                    </div>
                  )}
                </div>
              )}
              
              {/* Settings */}
              <button
                onClick={handleSettingsClick}
                className="w-full px-4 py-2 hover:bg-gray-50 flex items-center text-left"
              >
                <Settings size={16} className="mr-3 text-gray-500" />
                <span className="text-sm text-gray-800">Settings</span>
              </button>
              
              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full px-4 py-2 hover:bg-red-50 flex items-center text-left"
              >
                <LogOut size={16} className="mr-3 text-red-500" />
                <span className="text-sm text-red-600">Log out</span>
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};

export default Sidebar;