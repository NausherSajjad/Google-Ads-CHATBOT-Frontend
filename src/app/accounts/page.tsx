// 'use client';

// import { useEffect, useState } from 'react';
// import { useRouter } from 'next/navigation';

// export default function SelectCustomer() {
//   const [customerIds, setCustomerIds] = useState<string[]>([]);
//   const [selected, setSelected] = useState('');
//   const router = useRouter();

// async function fetchCustomerIds() {
//   const user = JSON.parse(localStorage.getItem('googleUser') || '{}');
//   const email = user?.email;

//   const res = await fetch(`http://127.0.0.1:8000/ads/accounts?email=${email}`);
//   const data = await res.json();
//   setCustomerIds(data.accounts || []);
// }
// useEffect(() => {
//   fetchCustomerIds();
// }, []);


//   const handleNext = () => {
//     localStorage.setItem('selectedCustomer', selected);
//     router.push('/manage-accounts');
//   };

//   return (
//     <div className="min-h-screen flex flex-col items-center justify-center">
//       <h2 className="text-xl font-bold mb-4">Select Customer ID</h2>
//       <select
//         className="border px-4 py-2 rounded-md mb-4"
//         onChange={(e) => setSelected(e.target.value)}
//         value={selected}
//       >
//         <option value="">Select...</option>
//         {customerIds.map((id) => (
//           <option key={id} value={id}>{id}</option>
//         ))}
//       </select>
//       <button
//         onClick={handleNext}
//         className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
//         disabled={!selected}
//       >
//         Next
//       </button>
//     </div>
//   );
// }



'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function SelectCustomer() {
  const [customerIds, setCustomerIds] = useState<string[]>([]);
  const [selected, setSelected] = useState('');
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const email = searchParams.get('email');
    const name = searchParams.get('name');
    const user_id = searchParams.get('user_id');

    if (email && name && user_id) {
      const user = { email, name, user_id };
      localStorage.setItem('googleUser', JSON.stringify(user));
    }
  }, [searchParams]);

 
  useEffect(() => {
    const fetchCustomerIds = async () => {
      const user = JSON.parse(localStorage.getItem('googleUser') || '{}');
      const email = user?.email;

      if (!email) return;

      const res = await fetch(`http://127.0.0.1:8000/ads/accounts?email=${email}`);
      const data = await res.json();
      setCustomerIds(data.accounts || []);
    };

    fetchCustomerIds();
  }, []);

  const handleNext = () => {
    localStorage.setItem('selectedCustomer', selected);
    router.push('/manage-accounts');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <h2 className="text-xl font-bold mb-4">Select Customer ID</h2>
      <select
        className="border px-4 py-2 rounded-md mb-4"
        onChange={(e) => setSelected(e.target.value)}
        value={selected}
      >
        <option value="">Select...</option>
        {customerIds.map((id) => (
          <option key={id} value={id}>{id}</option>
        ))}
      </select>
      <button
        onClick={handleNext}
        className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
        disabled={!selected}
      >
        Next
      </button>
    </div>
  );
}
