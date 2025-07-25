'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get the current URL params
        const urlParams = new URLSearchParams(window.location.search);
        const code = urlParams.get('code');
        
        if (code) {
          // Make request to your backend callback endpoint
          const response = await fetch(`http://127.0.0.1:8000/auth/callback/?code=${code}`);
          const data = await response.json();
          
          if (data.message === "Google Ads account connected successfully.") {
            // Store user data in localStorage
            const userData = {
              email: data.email,
              name: data.name,
              user_id: data.user_id,
              google_user_id: data.google_user_id
            };
            
            localStorage.setItem('googleUser', JSON.stringify(userData));
            
           
            router.push('/accounts');
          } else {
         
            console.error('Authentication failed:', data);
            router.push('/login');
          }
        } else {
          // Handle error - no code parameter
          router.push('/login');
        }
      } catch (error) {
        console.error('Callback error:', error);
        router.push('/login');
      }
    };

    handleCallback();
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