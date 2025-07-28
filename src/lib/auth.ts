// "use client";

// import { useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { isAuthenticated } from './api';

// // Custom hook to protect routes
// export function useAuthProtection(redirectPath = '/login') {
//   const router = useRouter();

//   useEffect(() => {
//     // Check if running in browser environment
//     if (typeof window !== 'undefined') {
//       const checkAuth = async () => {
//         if (!isAuthenticated()) {
//           router.replace(redirectPath);
//         }
//       };
//       checkAuth();
//     }
//   }, [router, redirectPath]);

//   return isAuthenticated();
// }

// // Custom hook to check if user is already logged in
// export function useRedirectIfAuthenticated(redirectPath = '/dashboard') {
//   const router = useRouter();

//   useEffect(() => {
//     // Check if running in browser environment
//     if (typeof window !== 'undefined') {
//       const checkAuth = async () => {
//         if (isAuthenticated()) {
//           router.replace(redirectPath);
//         }
//       };
//       checkAuth();
//     }
//   }, [router, redirectPath]);

//   return !isAuthenticated();
// } 