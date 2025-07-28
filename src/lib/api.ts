// // API base URL
// export const BASE_URL = 'http://127.0.0.1:8000/auth';

// // User related endpoints
// export const API_ENDPOINTS = {
//   LOGIN: `${BASE_URL}/google/`,
//   REGISTER: `${BASE_URL}/users/register`,
//   NEW_CHAT: `${BASE_URL}/users/chat/new`,
//   QUERY_CHAT: (chatId: string) => `${BASE_URL}/users/chat/${chatId}/query`,
//   CHAT_HISTORY: (timePeriod: string) => `${BASE_URL}/users/chat/history?time_period=${timePeriod}`,
//   STRIPE_PRODUCTS: `${BASE_URL}/stripe/products`,
// };

// // Types
// export interface LoginRequest {
//   email: string;
//   password: string;
// }

// export interface RegisterRequest {
//   name?: string;
//   email: string;
//   password: string;
// }

// export interface User {
//   id: string;
//   email: string;
//   name: string | null;
//   is_active: boolean;
//   is_superuser: boolean;
//   created_at: string;
//   updated_at: string;
// }

// export interface LoginResponse {
//   access_token: string;
//   user: User;
// }

// export interface ChatResponse {
//   chat_id: string;
//   title: string;
//   created_at: string;
// }

// export interface QueryRequest {
//   message: string;
// }

// export interface SourceDocument {
//   content: string;
//   metadata: {
//     [key: string]: any;
//     source: string;
//     page?: number;
//     title?: string;
//   };
//   relevance_score: number;
//   source_type: string;
//   content_type: string;
//   confidence: number;
// }

// export interface QueryResponse {
//   status: string;
//   message: string;
//   answer: string;
//   source_documents: SourceDocument[];
//   best_match_source_type: string;
// }

// export interface ChatHistoryItem {
//   query: string;
//   answer: string;
//   date: string;
//   time: string;
//   chat_id: string;
//   chat_title: string;
// }

// export interface StripeProduct {
//   id: string;
//   name: string;
//   description: string;
//   price_id: string;
//   amount: number;
//   currency: string;
//   is_subscription: {
//     interval: string;
//     interval_count: number;
//     meter: null;
//     trial_period_days: null;
//     usage_type: string;
//   } | null;
// }

// export interface StripeProductsResponse {
//   status: string;
//   products: StripeProduct[];
// }

// export interface PaymentIntentResponse {
//   status: string;
//   payment_url: string;
//   session_id: string;
//   customer_id: string;
//   plan: string;
//   amount: number;
//   currency: string;
// }

// // Check if we're in the browser environment
// const isBrowser = typeof window !== 'undefined';

// // Authentication API functions
// export const loginUser = async (data: LoginRequest): Promise<LoginResponse> => {
//   const response = await fetch(API_ENDPOINTS.LOGIN, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//     },
//     body: JSON.stringify(data),
//   });

//   if (!response.ok) {
//     const errorData = await response.json();
//     throw new Error(errorData.detail || 'Login failed');
//   }

//   return response.json();
// };

// export const registerUser = async (data: RegisterRequest): Promise<User> => {
//   const response = await fetch(API_ENDPOINTS.REGISTER, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//     },
//     body: JSON.stringify(data),
//   });

//   if (!response.ok) {
//     const errorData = await response.json();
//     throw new Error(errorData.detail || 'Registration failed');
//   }

//   return response.json();
// };

// // Local storage helpers - safe for SSR
// export const saveUserData = (data: LoginResponse) => {
//   if (isBrowser) {
//     // Set token in cookie with Secure flag for production/HTTPS
//     document.cookie = `token=${data.access_token}; path=/; max-age=2592000; SameSite=Strict; Secure`;
//     localStorage.setItem('token', data.access_token); // Ensure token is also in localStorage
//     localStorage.setItem('user', JSON.stringify(data.user));
//   }
// };

// export const getUserData = () => {
//   if (isBrowser) {
//     const user = localStorage.getItem('user');
//     return user ? JSON.parse(user) : null;
//   }
//   return null;
// };

// export const getToken = () => {
//   if (isBrowser) {
//     // Try cookie first
//     const cookies = document.cookie.split(';');
//     const tokenCookie = cookies.find(cookie => cookie.trim().startsWith('token='));
//     if (tokenCookie) return tokenCookie.split('=')[1];
//     // Fallback to localStorage
//     return localStorage.getItem('token');
//   }
//   return null;
// };

// export const clearUserData = () => {
//   if (isBrowser) {
//     // Clear all cookies
//     const cookies = document.cookie.split(';');
//     for (let i = 0; i < cookies.length; i++) {
//       const cookie = cookies[i];
//       const eqPos = cookie.indexOf('=');
//       const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
//       document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
//     }
    
//     // Clear all localStorage
//     localStorage.clear();
//   }
// };

// export const isAuthenticated = () => {
//   return !!getToken();
// };

// function handle401() {
//   if (typeof window !== 'undefined') {
//     clearUserData();
//     window.location.href = '/login';
//   }
// }

// // Chat API functions
// export const createNewChat = async (): Promise<ChatResponse> => {
//   const token = getToken();
//   if (!token) {
//     handle401();
//     throw new Error('Authentication required');
//   }
//   const response = await fetch(API_ENDPOINTS.NEW_CHAT, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${token}`
//     }
//   });
//   if (response.status === 401) {
//     handle401();
//     throw new Error('Unauthorized');
//   }
//   if (!response.ok) {
//     const errorData = await response.json();
//     throw new Error(errorData.detail || 'Failed to create new chat');
//   }
//   return response.json();
// };

// // Local storage helpers for chat
// export const saveCurrentChat = (chatData: ChatResponse) => {
//   if (isBrowser) {
//     localStorage.setItem('currentChat', JSON.stringify(chatData));
//   }
// };

// export const getCurrentChat = () => {
//   if (isBrowser) {
//     const chat = localStorage.getItem('currentChat');
//     return chat ? JSON.parse(chat) : null;
//   }
//   return null;
// };

// export const resetCurrentChat = () => {
//   if (isBrowser) {
//     localStorage.removeItem('currentChat');
//   }
// };

// export const queryChatMessage = async (chatId: string, message: string): Promise<QueryResponse> => {
//   const token = getToken();
//   if (!token) {
//     handle401();
//     throw new Error('Authentication required');
//   }
//   if (!chatId) {
//     throw new Error('Chat ID is required');
//   }
//   const response = await fetch(API_ENDPOINTS.QUERY_CHAT(chatId), {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${token}`
//     },
//     body: JSON.stringify({ message })
//   });
//   if (response.status === 401) {
//     handle401();
//     throw new Error('Unauthorized');
//   }
//   if (!response.ok) {
//     const errorData = await response.json();
//     throw new Error(errorData.detail || 'Failed to send message');
//   }
//   return response.json();
// };

// export const getChatHistory = async (timePeriod: 'today' | 'week' | 'month'): Promise<ChatHistoryItem[]> => {
//   const token = getToken();
//   if (!token) {
//     handle401();
//     throw new Error('Authentication required');
//   }
//   const response = await fetch(API_ENDPOINTS.CHAT_HISTORY(timePeriod), {
//     method: 'GET',
//     headers: {
//       'Authorization': `Bearer ${token}`
//     }
//   });
//   if (response.status === 401) {
//     handle401();
//     throw new Error('Unauthorized');
//   }
//   if (!response.ok) {
//     const errorData = await response.json();
//     throw new Error(errorData.detail || 'Failed to fetch chat history');
//   }
//   return response.json();
// };

// export const clearAllData = () => {
//   if (isBrowser) {
//     // Clear all cookies
//     const cookies = document.cookie.split(';');
//     for (let i = 0; i < cookies.length; i++) {
//       const cookie = cookies[i];
//       const eqPos = cookie.indexOf('=');
//       const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
//       document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT`;
//     }
    
//     // Clear all localStorage
//     localStorage.clear();
//   }
// };

// export const getStripeProducts = async (): Promise<StripeProductsResponse> => {
//   const token = getToken();
//   if (!token) {
//     handle401();
//     throw new Error('Authentication required');
//   }
//   const response = await fetch(API_ENDPOINTS.STRIPE_PRODUCTS, {
//     method: 'GET',
//     headers: {
//       'Authorization': `Bearer ${token}`
//     }
//   });
//   if (response.status === 401) {
//     handle401();
//     throw new Error('Unauthorized');
//   }
//   if (!response.ok) {
//     const errorData = await response.json();
//     throw new Error(errorData.detail || 'Failed to fetch subscription plans');
//   }
//   return response.json();
// };

// export const createStripePaymentIntent = async (plan: string): Promise<PaymentIntentResponse> => {
//   const token = getToken();
//   if (!token) {
//     handle401();
//     throw new Error('Authentication required');
//   }
//   const response = await fetch(`${BASE_URL}/stripe/create-payment-intent`, {
//     method: 'POST',
//     headers: {
//       'Content-Type': 'application/json',
//       'Authorization': `Bearer ${token}`
//     },
//     body: JSON.stringify({ plan })
//   });
//   if (response.status === 401) {
//     handle401();
//     throw new Error('Unauthorized');
//   }
//   if (!response.ok) {
//     const errorData = await response.json();
//     throw new Error(errorData.detail || 'Failed to create payment intent');
//   }
//   return response.json();
// };

// // Utility function to check cookie data
// export const checkCookieData = () => {
//   if (isBrowser) {
//     console.log('All Cookies:', document.cookie);
//     const token = getToken();
//     console.log('Token:', token);
//     const user = getUserData();
//     console.log('User Data:', user);
//   }
// };