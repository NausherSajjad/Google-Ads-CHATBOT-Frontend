// 'use client';

// import { useEffect } from 'react';
// import { useRouter } from 'next/navigation';

// export default function AuthCallback() {
//   const router = useRouter();

//   useEffect(() => {
//     const handleCallback = async () => {
//       try {
//         // Get the current URL params
//         const urlParams = new URLSearchParams(window.location.search);
//         const code = urlParams.get('code');
        
//         if (code) {
//           // Make request to your backend callback endpoint
//           const response = await fetch(`http://127.0.0.1:8000/auth/callback/?code=${code}`);
//           const data = await response.json();
          
//           if (data.message === "Google Ads account connected successfully.") {
//             // Store user data in localStorage
//             const userData = {
//               email: data.email,
//               name: data.name,
//               user_id: data.user_id,
//               google_user_id: data.google_user_id
//             };
            
//             localStorage.setItem('googleUser', JSON.stringify(userData));
            
           
//             router.push('/accounts');
//           } else {
         
//             console.error('Authentication failed:', data);
//             router.push('/login');
//           }
//         } else {
//           // Handle error - no code parameter
//           router.push('/login');
//         }
//       } catch (error) {
//         console.error('Callback error:', error);
//         router.push('/login');
//       }
//     };

//     handleCallback();
//   }, [router]);

//   return (
//     <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
//       <div className="text-center">
//         <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
//         <h2 className="text-xl font-semibold text-gray-900 mb-2">
//           Completing authentication...
//         </h2>
//         <p className="text-gray-600">
//           Please wait while we set up your account.
//         </p>
//       </div>
//     </div>
//   );
// }



'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthCallback() {
  const router = useRouter();

useEffect(() => {

  const urlParams = new URLSearchParams(window.location.search);

  const email = urlParams.get('email');
  const name = urlParams.get('name');
  const user_id = urlParams.get('user_id');
  const google_user_id = urlParams.get('google_user_id');

  console.log("Parsed URL Parameters:");
  console.log("Email:", email);
  console.log("Name:", name);
  console.log("User ID:", user_id);
  console.log("Google User ID:", google_user_id);

  if (email && name && user_id) {
    const userData = {
      email,
      name,
      user_id,
      google_user_id,
    };

    console.log("Saving user data to localStorage:", userData);
    localStorage.setItem('googleUser', JSON.stringify(userData));
    try {
      // Mark authenticated for middleware via non-HttpOnly cookie
      document.cookie = `auth=1; path=/; max-age=${7 * 24 * 60 * 60}`;
    } catch (e) {
      console.warn('Failed setting auth cookie', e);
    }
    
    // Clear any stale account selections from previous sessions
    localStorage.removeItem('selectedCustomer');
    localStorage.removeItem('selectedSubAccount');
    
    console.log("Redirecting to /accounts...");
    router.push('/accounts');
  } else {
    console.error('Missing user data in URL');
    router.push('/login');
  }
}, [router]);

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Completing authentication...
        </h2>
        <p className="text-gray-600">
          Please wait while we set up your account.
        </p>
      </div>
    </div>
  );
}
