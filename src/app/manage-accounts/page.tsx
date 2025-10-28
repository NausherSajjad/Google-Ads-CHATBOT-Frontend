'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SelectSubAccount() {
  const [subAccounts, setSubAccounts] = useState<any[]>([]);
  const [selected, setSelected] = useState('');

  const router = useRouter();

//  async function fetchSubaccounts() {
//   const user = JSON.parse(localStorage.getItem('googleUser') || '{}');
//   const email = user?.email;
//   const mccId = localStorage.getItem('selectedCustomer');

//   const res = await fetch(`http://127.0.0.1:8000/ads/list-managed-accounts?user_email=${email}&mcc_id=${mccId}`);
//   const data = await res.json();
//   setSubAccounts(data.accounts || []);
// }

async function fetchSubaccounts() {
  const user = JSON.parse(localStorage.getItem('googleUser') || '{}');
  const email = user?.email;
  const mccId = localStorage.getItem('selectedCustomer');

  // Add retry logic with delay
  const maxRetries = 3;
  const delayMs = 2000; // 2 seconds delay between retries
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const res = await fetch(`http://127.0.0.1:8000/ads/list-managed-accounts?user_email=${email}&mcc_id=${mccId}`);
      
      if (res.ok) {
        const data = await res.json();
        setSubAccounts(data.accounts || []);
        return; // Success, exit the function
      }
      
      // If not the last attempt, wait before retrying
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    } catch (error) {
      console.error(`Attempt ${attempt} failed:`, error);
      
      // If not the last attempt, wait before retrying
      if (attempt < maxRetries) {
        await new Promise(resolve => setTimeout(resolve, delayMs));
      }
    }
  }
  
  // All retries failed
  console.error('Failed to fetch subaccounts after retries');
}

useEffect(() => {
  fetchSubaccounts();
}, []);

  const handleFinish = () => {
   const cleanId = selected.replace('customers/', '');
  localStorage.setItem('selectedSubAccount', cleanId);
  router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <h2 className="text-xl font-bold mb-4">Select Sub Account</h2>
      <select
        className="border px-4 py-2 rounded-md mb-4"
        onChange={(e) => setSelected(e.target.value)}
        value={selected}
      >
        <option value="">Select...</option>
      {subAccounts.map((account, index) => (
  <option 
    key={account?.customer_id || index} 
    value={account.customer_id}
  >
    {account.name || account.customer_id}
  </option>
))}
      </select>
      <button
        onClick={handleFinish}
        className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50"
        disabled={!selected}
      >
        Finish
      </button>
    </div>
  );
}
