// "use client";
// import React, { useState } from "react";
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Textarea } from '@/components/ui/textarea';
// import { Card, CardContent } from '@/components/ui/card';
// import { Label } from '@/components/ui/label';
// import Sidebar from "@/components/Sidebar"

// const BulkCampaignForm = () => {
//   const [template, setTemplate] = useState("");
//   const [campaignName, setCampaignName] = useState("");
//   const [budget, setBudget] = useState("");
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");
//   const [loading, setLoading] = useState(false);
//  const [sidebarOpen, setSidebarOpen] = useState(true);
//   const [feedback, setFeedback] = useState<null | string>(null);
//   const [feedbackType, setFeedbackType] = useState<'success' | 'error'>('success');

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setFeedback(null);
//     setFeedbackType('success');

//     try {
//       // simple client-side validations
//       if (!template || !campaignName || !budget || !startDate || !endDate) {
//         setFeedbackType('error');
//         setFeedback('Please fill all required fields.');
//         return;
//       }
//       if (Number(budget) <= 0) {
//         setFeedbackType('error');
//         setFeedback('Budget per campaign must be greater than 0.');
//         return;
//       }
//       // normalize YYYYMMDD strings and check against today
//       const today = new Date();
//       const yyyy = today.getFullYear();
//       const mm = String(today.getMonth() + 1).padStart(2, '0');
//       const dd = String(today.getDate()).padStart(2, '0');
//       const todayStr = `${yyyy}${mm}${dd}`;

//       if (endDate < startDate) {
//         setFeedbackType('error');
//         setFeedback('End date must be on or after start date.');
//         return;
//       }
//       if (startDate < todayStr) {
//         setFeedbackType('error');
//         setFeedback('Start date cannot be in the past.');
//         return;
//       }
//       if (endDate < todayStr) {
//         setFeedbackType('error');
//         setFeedback('End date cannot be in the past.');
//         return;
//       }
//       // uniqueness check (client-side cache)
//       const used = JSON.parse(localStorage.getItem('usedCampaignNames') || '[]') as string[];
//       if (used.includes(campaignName)) {
//         setFeedbackType('error');
//         setFeedback('Campaign name must be unique.');
//         return;
//       }

//       const BASE_URL = 'http://127.0.0.1:8000';
//       const mccId = localStorage.getItem('selectedCustomer');
//       const customerId = localStorage.getItem('selectedSubAccount');
//       if (!mccId || !customerId) {
//         setFeedbackType('error');
//         setFeedback('Please select MCC and Customer in the sidebar.');
//         return;
//       }

//       const res = await fetch(`${BASE_URL}/campaign/bulk-create?customer_id=${encodeURIComponent(customerId)}&mcc_id=${encodeURIComponent(mccId)}`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           template_name: template,
//           bulk_campaign_name: campaignName,
//           budget_per_campaign: Number(budget),
//           start_date: startDate,
//           end_date: endDate
//         })
//       });
//       if (!res.ok) {
//         const errText = await res.text();
//         let msg = 'Failed to create bulk campaigns';
//         try {
//           const data = JSON.parse(errText);
//           msg = data.detail || msg;
//           // Friendly mapping for Google Ads date errors
//           if (typeof msg === 'string' && /past/i.test(msg)) {
//             msg = 'Start/end date cannot be in the past. Please pick future dates.';
//           }
//         } catch {}
//         setFeedbackType('error');
//         setFeedback(msg);
//         return;
//       }
//       const data = await res.json();
//       setFeedbackType('success');
//       // Show the exact message returned by backend (e.g., "5 campaigns created successfully")
//       setFeedback(data.message);
//       // optionally keep a recent name list if needed (removed to avoid blocking legitimate retries)
//       // optionally clear form
//       // setCampaignName("");
//     } catch (error) {
//       setFeedbackType('error');
//       setFeedback("Something went wrong. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//    <div className="flex min-h-screen bg-white">
//         <Sidebar 
//       isOpen={sidebarOpen} 
//       onToggle={() => setSidebarOpen(!sidebarOpen)}
//       onClose={() => setSidebarOpen(false)}
//     />
    
//     {sidebarOpen && (
//       <div 
//         className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
//         onClick={() => setSidebarOpen(false)}
//       />
//     )}

//     <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-54' : 'md:ml-0'}`}>
//   <div className="flex justify-center items-start min-h-screen pt-10 px-4">
//     <div className="w-full max-w-2xl">
//       <Card className="shadow-md bg-white border-white">
//         <CardContent className="p-6 space-y-5 bg-white">
//           <h2 className="text-2xl font-semibold text-gray-800">Bulk Campaign Creator</h2>
          
//           <div className="space-y-4">
//             {/* Template Name (manual entry) */}
//             <div>
//               <Label htmlFor="template" className="text-gray-800">Template Name</Label>
//               <Input
//                 id="template"
//                 type="text"
//                 value={template}
//                 onChange={(e) => setTemplate(e.target.value)}
//                 placeholder="e.g. Exclusive Furniture"
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//             </div>

//             {/* Campaign Name (must be unique) */}
//             <div>
//               <Label htmlFor="campaignName" className="text-gray-800">Bulk Campaign Name</Label>
//               <Input
//                 id="campaignName"
//                 type="text"
//                 value={campaignName}
//                 onChange={(e) => setCampaignName(e.target.value)}
//                 placeholder="e.g. Exclusive Furniture"
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//             </div>

//             {/* Budget */}
//             <div>
//               <Label htmlFor="budget" className="text-gray-800">Budget per Campaign (USD)</Label>
//               <Input
//                 id="budget"
//                 type="number"
//                 value={budget}
//                 onChange={(e) => setBudget(e.target.value)}
//                 placeholder=""
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//             </div>

//             {/* Start Date */}
//             <div>
//               <Label htmlFor="startDate" className="text-gray-800">Start Date (YYYYMMDD)</Label>
//               <Input
//                 id="startDate"
//                 type="text"
//                 value={startDate}
//                 onChange={(e) => setStartDate(e.target.value)}
//                 placeholder="20251201"
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//             </div>

//             {/* End Date */}
//             <div>
//               <Label htmlFor="endDate" className="text-gray-800">End Date (YYYYMMDD)</Label>
//               <Input
//                 id="endDate"
//                 type="text"
//                 value={endDate}
//                 onChange={(e) => setEndDate(e.target.value)}
//                 placeholder="20251231"
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//             </div>

//             {/* Objective */}
//             {/* <div>
//               <Label htmlFor="objective" className="text-gray-800">Campaign Objective</Label>
//               <select
//                 id="objective"
//                 value={objective}
//                 onChange={(e) => setObjective(e.target.value)}
//                 className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
//                 required
//               >
//                 <option value="">Select Objective</option>
//                 <option value="traffic">Traffic</option>
//                 <option value="leads">Leads</option>
//                 <option value="conversions">Conversions</option>
//               </select>
//             </div> */}

//             {/* Removed count to align with backend */}

//             {/* Submit Button */}
//             <Button
//               onClick={handleSubmit}
//               className="w-full bg-blue-600 hover:bg-blue-700 text-white"
//               disabled={loading}
//             >
//               {loading ? "Creating Campaigns..." : "Create Bulk Campaigns"}
//             </Button>
//           </div>

//           {/* Feedback */}
//           {feedback && (
//             <div className={`text-center mt-4 text-sm font-medium p-3 rounded-md ${feedbackType === 'success' ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
//               {feedback}
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//     </div>
//     </div>
//     </div>
//   );
// };

// export default BulkCampaignForm;


// "use client";
// import React, { useState } from "react";
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Textarea } from '@/components/ui/textarea';
// import { Card, CardContent } from '@/components/ui/card';
// import { Label } from '@/components/ui/label';
// import Sidebar from "@/components/Sidebar"

// const BulkCampaignForm = () => {
//   const [template, setTemplate] = useState("");
//   const [campaignName, setCampaignName] = useState("");
//   const [budget, setBudget] = useState("");
//   const [startDate, setStartDate] = useState("");
//   const [endDate, setEndDate] = useState("");
//   const [loading, setLoading] = useState(false);
//  const [sidebarOpen, setSidebarOpen] = useState(true);
//   const [feedback, setFeedback] = useState<null | string>(null);
//   const [feedbackType, setFeedbackType] = useState<'success' | 'error'>('success');

//   // Helper function to normalize date format
//   const normalizeDateString = (dateStr: string): string => {
//     // Remove any hyphens and ensure YYYYMMDD format
//     return dateStr.replace(/-/g, '');
//   };

//   // Helper function to validate date format
//   const isValidDateFormat = (dateStr: string): boolean => {
//     const normalized = normalizeDateString(dateStr);
//     // Check if it's exactly 8 digits and represents a valid date
//     if (!/^\d{8}$/.test(normalized)) return false;
    
//     const year = parseInt(normalized.substring(0, 4));
//     const month = parseInt(normalized.substring(4, 6));
//     const day = parseInt(normalized.substring(6, 8));
    
//     const date = new Date(year, month - 1, day);
//     return date.getFullYear() === year && 
//            date.getMonth() === month - 1 && 
//            date.getDate() === day;
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setFeedback(null);
//     setFeedbackType('success');

//     try {
//       // Simple client-side validations
//       if (!template || !campaignName || !budget || !startDate || !endDate) {
//         setFeedbackType('error');
//         setFeedback('Please fill all required fields.');
//         return;
//       }
      
//       if (Number(budget) <= 0) {
//         setFeedbackType('error');
//         setFeedback('Budget per campaign must be greater than 0.');
//         return;
//       }

//       // Validate date formats
//       if (!isValidDateFormat(startDate)) {
//         setFeedbackType('error');
//         setFeedback('Please enter start date in YYYY-MM-DD format (e.g., 2025-08-27).');
//         return;
//       }

//       if (!isValidDateFormat(endDate)) {
//         setFeedbackType('error');
//         setFeedback('Please enter end date in YYYY-MM-DD format (e.g., 2025-12-31).');
//         return;
//       }

//       // Normalize dates for comparison
//       const normalizedStartDate = normalizeDateString(startDate);
//       const normalizedEndDate = normalizeDateString(endDate);
      
//       // Get today's date in YYYYMMDD format
//       const today = new Date();
//       const yyyy = today.getFullYear();
//       const mm = String(today.getMonth() + 1).padStart(2, '0');
//       const dd = String(today.getDate()).padStart(2, '0');
//       const todayStr = `${yyyy}${mm}${dd}`;

//       // Date validations using normalized strings
//       if (normalizedEndDate < normalizedStartDate) {
//         setFeedbackType('error');
//         setFeedback('End date must be on or after start date.');
//         return;
//       }

//       if (normalizedStartDate < todayStr) {
//         setFeedbackType('error');
//         setFeedback('Start date cannot be in the past.');
//         return;
//       }

//       if (normalizedEndDate < todayStr) {
//         setFeedbackType('error');
//         setFeedback('End date cannot be in the past.');
//         return;
//       }

//       // Uniqueness check (client-side cache)
//       const used = JSON.parse(localStorage.getItem('usedCampaignNames') || '[]') as string[];
//       if (used.includes(campaignName)) {
//         setFeedbackType('error');
//         setFeedback('Campaign name must be unique.');
//         return;
//       }

//       const BASE_URL = 'http://127.0.0.1:8000';
//       const mccId = localStorage.getItem('selectedCustomer');
//       const customerId = localStorage.getItem('selectedSubAccount');
//       if (!mccId || !customerId) {
//         setFeedbackType('error');
//         setFeedback('Please select MCC and Customer in the sidebar.');
//         return;
//       }

//       // Send the normalized date format to the backend
//       const res = await fetch(`${BASE_URL}/campaign/bulk-create?customer_id=${encodeURIComponent(customerId)}&mcc_id=${encodeURIComponent(mccId)}`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           template_name: template,
//           bulk_campaign_name: campaignName,
//           budget_per_campaign: Number(budget),
//           start_date: normalizedStartDate, // Send YYYYMMDD format
//           end_date: normalizedEndDate
//         })
//       });
      
//       if (!res.ok) {
//         const errText = await res.text();
//         let msg = 'Failed to create bulk campaigns';
//         try {
//           const data = JSON.parse(errText);
//           msg = data.detail || msg;
//           // Friendly mapping for Google Ads date errors
//           if (typeof msg === 'string' && /past/i.test(msg)) {
//             msg = 'Start/end date cannot be in the past. Please pick future dates.';
//           }
//         } catch {}
//         setFeedbackType('error');
//         setFeedback(msg);
//         return;
//       }
      
//       const data = await res.json();
//       setFeedbackType('success');
//       setFeedback(data.message);
//     } catch (error) {
//       setFeedbackType('error');
//       setFeedback("Something went wrong. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//    <div className="flex min-h-screen bg-white">
//         <Sidebar 
//       isOpen={sidebarOpen} 
//       onToggle={() => setSidebarOpen(!sidebarOpen)}
//       onClose={() => setSidebarOpen(false)}
//     />
    
//     {sidebarOpen && (
//       <div 
//         className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
//         onClick={() => setSidebarOpen(false)}
//       />
//     )}

//     <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
//   <div className="flex justify-center items-start min-h-screen pt-10 px-4">
//     <div className="w-full max-w-2xl">
//       <Card className="shadow-md bg-white border-white">
//         <CardContent className="p-6 space-y-5 bg-white">
//           <h2 className="text-2xl font-semibold text-gray-800">Bulk Campaign Creator</h2>
          
//           <div className="space-y-4">
//             {/* Template Name (manual entry) */}
//             <div>
//               <Label htmlFor="template" className="text-gray-800">Template Name</Label>
//               <Input
//                 id="template"
//                 type="text"
//                 value={template}
//                 onChange={(e) => setTemplate(e.target.value)}
//                 placeholder=""
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//             </div>

//             {/* Campaign Name (must be unique) */}
//             <div>
//               <Label htmlFor="campaignName" className="text-gray-800">Bulk Campaign Name</Label>
//               <Input
//                 id="campaignName"
//                 type="text"
//                 value={campaignName}
//                 onChange={(e) => setCampaignName(e.target.value)}
//                 placeholder=""
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//             </div>

//             {/* Budget */}
//             <div>
//               <Label htmlFor="budget" className="text-gray-800">Budget per Campaign (USD)</Label>
//               <Input
//                 id="budget"
//                 type="number"
//                 value={budget}
//                 onChange={(e) => setBudget(e.target.value)}
//                 placeholder=""
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//             </div>

//             {/* Start Date */}
//             <div>
//               <Label htmlFor="startDate" className="text-gray-800">Start Date (YYYY-MM-DD)</Label>
//               <Input
//                 id="startDate"
//                 type="text"
//                 value={startDate}
//                 onChange={(e) => setStartDate(e.target.value)}
//                 placeholder=""
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//               <p className="text-xs text-gray-500 mt-1">Format: YYYY-MM-DD (e.g., 2025-08-27)</p>
//             </div>

//             {/* End Date */}
//             <div>
//               <Label htmlFor="endDate" className="text-gray-800">End Date (YYYY-MM-DD)</Label>
//               <Input
//                 id="endDate"
//                 type="text"
//                 value={endDate}
//                 onChange={(e) => setEndDate(e.target.value)}
//                 placeholder=""
//                 required
//                 className="bg-white border-gray-200 text-gray-800"
//               />
//               <p className="text-xs text-gray-500 mt-1">Format: YYYY-MM-DD (e.g., 2025-12-31)</p>
//             </div>

//             {/* Submit Button */}
//             <Button
//               onClick={handleSubmit}
//               className="w-full bg-blue-600 hover:bg-blue-700 text-white"
//               disabled={loading}
//             >
//               {loading ? "Creating Campaigns..." : "Create Bulk Campaigns"}
//             </Button>
//           </div>

//           {/* Feedback */}
//           {feedback && (
//             <div className={`text-center mt-4 text-sm font-medium p-3 rounded-md ${feedbackType === 'success' ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
//               {feedback}
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//     </div>
//     </div>
//     </div>
//   );
// };

// export default BulkCampaignForm;





"use client";
import React, { useState, useEffect } from "react";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import Sidebar from "@/components/Sidebar"

const BulkCampaignForm = () => {
  const [template, setTemplate] = useState("");
  const [templates, setTemplates] = useState<any[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [campaignName, setCampaignName] = useState("");
  const [budget, setBudget] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [feedback, setFeedback] = useState<null | string>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error'>('success');
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedSubAccount, setSelectedSubAccount] = useState("");

  // Safe localStorage access after component mounts
  useEffect(() => {
    setSelectedCustomer(localStorage.getItem('selectedCustomer') || '');
    setSelectedSubAccount(localStorage.getItem('selectedSubAccount') || '');
  }, []);

  // Fetch templates when customer/subaccount is available
  const fetchTemplates = async () => {
    if (!selectedCustomer || !selectedSubAccount) {
      return;
    }

    setTemplatesLoading(true);
    try {
      const response = await fetch(
        `http://127.0.0.1:8000/campaign/list-templates?customer_id=${selectedSubAccount}&mcc_id=${selectedCustomer}`
      );
      const data = await response.json();
      
      const transformedTemplates = data.templates?.map((template: any) => ({
        id: template.id,
        name: template.Template_name,
        description: template.Ad_description || 'No description available',
        defaultBudget: (template.Budget ?? 0).toString(),
        defaultLocations: template.Target_location || 'Not specified',
        defaultObjective: template.keywords || ''
      })) || [];
      
      setTemplates(transformedTemplates);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setTemplatesLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCustomer && selectedSubAccount) {
      fetchTemplates();
    }
  }, [selectedCustomer, selectedSubAccount]);

  // Handle storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setSelectedCustomer(localStorage.getItem('selectedCustomer') || '');
      setSelectedSubAccount(localStorage.getItem('selectedSubAccount') || '');
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Helper function to normalize date format
  const normalizeDateString = (dateStr: string): string => {
    // Remove any hyphens and ensure YYYYMMDD format
    return dateStr.replace(/-/g, '');
  };

  // Helper function to validate date format
  const isValidDateFormat = (dateStr: string): boolean => {
    const normalized = normalizeDateString(dateStr);
    // Check if it's exactly 8 digits and represents a valid date
    if (!/^\d{8}$/.test(normalized)) return false;
    
    const year = parseInt(normalized.substring(0, 4));
    const month = parseInt(normalized.substring(4, 6));
    const day = parseInt(normalized.substring(6, 8));
    
    const date = new Date(year, month - 1, day);
    return date.getFullYear() === year && 
           date.getMonth() === month - 1 && 
           date.getDate() === day;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    setFeedbackType('success');

    try {
      // Simple client-side validations
      if (!template || !campaignName || !budget || !startDate || !endDate) {
        setFeedbackType('error');
        setFeedback('Please fill all required fields.');
        return;
      }
      
      if (Number(budget) <= 0) {
        setFeedbackType('error');
        setFeedback('Budget per campaign must be greater than 0.');
        return;
      }

      // Validate date formats
      if (!isValidDateFormat(startDate)) {
        setFeedbackType('error');
        setFeedback('Please enter start date in YYYY-MM-DD format (e.g., 2025-08-27).');
        return;
      }

      if (!isValidDateFormat(endDate)) {
        setFeedbackType('error');
        setFeedback('Please enter end date in YYYY-MM-DD format (e.g., 2025-12-31).');
        return;
      }

      // Normalize dates for comparison
      const normalizedStartDate = normalizeDateString(startDate);
      const normalizedEndDate = normalizeDateString(endDate);
      
      // Get today's date in YYYYMMDD format
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const todayStr = `${yyyy}${mm}${dd}`;

      // Date validations using normalized strings
      if (normalizedEndDate < normalizedStartDate) {
        setFeedbackType('error');
        setFeedback('End date must be on or after start date.');
        return;
      }

      if (normalizedStartDate < todayStr) {
        setFeedbackType('error');
        setFeedback('Start date cannot be in the past.');
        return;
      }

      if (normalizedEndDate < todayStr) {
        setFeedbackType('error');
        setFeedback('End date cannot be in the past.');
        return;
      }

      // Uniqueness check (client-side cache)
      const used = JSON.parse(localStorage.getItem('usedCampaignNames') || '[]') as string[];
      if (used.includes(campaignName)) {
        setFeedbackType('error');
        setFeedback('Campaign name must be unique.');
        return;
      }

      const BASE_URL = 'http://127.0.0.1:8000';
      const mccId = localStorage.getItem('selectedCustomer');
      const customerId = localStorage.getItem('selectedSubAccount');
      if (!mccId || !customerId) {
        setFeedbackType('error');
        setFeedback('Please select MCC and Customer in the sidebar.');
        return;
      }

      // Send the normalized date format to the backend
      const res = await fetch(`${BASE_URL}/campaign/bulk-create?customer_id=${encodeURIComponent(customerId)}&mcc_id=${encodeURIComponent(mccId)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_name: template,
          bulk_campaign_name: campaignName,
          budget_per_campaign: Number(budget),
          start_date: normalizedStartDate, // Send YYYYMMDD format
          end_date: normalizedEndDate
        })
      });
      
      if (!res.ok) {
        const errText = await res.text();
        let msg = 'Failed to create bulk campaigns';
        try {
          const data = JSON.parse(errText);
          msg = data.detail || msg;
          // Friendly mapping for Google Ads date errors
          if (typeof msg === 'string' && /past/i.test(msg)) {
            msg = 'Start/end date cannot be in the past. Please pick future dates.';
          }
        } catch {}
        setFeedbackType('error');
        setFeedback(msg);
        return;
      }
      
      const data = await res.json();
      setFeedbackType('success');
      setFeedback(data.message);
    } catch (error) {
      setFeedbackType('error');
      setFeedback("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
   <div className="flex min-h-screen bg-white">
        <Sidebar 
      isOpen={sidebarOpen} 
      onToggle={() => setSidebarOpen(!sidebarOpen)}
      onClose={() => setSidebarOpen(false)}
    />
    
    {sidebarOpen && (
      <div 
        className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
        onClick={() => setSidebarOpen(false)}
      />
    )}

    <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
  <div className="flex justify-center items-start min-h-screen pt-10 px-4">
    <div className="w-full max-w-2xl">
      <Card className="shadow-md bg-white border-white">
        <CardContent className="p-6 space-y-5 bg-white">
          <h2 className="text-2xl font-semibold text-gray-800">Bulk Campaign Creator</h2>
          
          <div className="space-y-4">
            {/* Template Name (dropdown) */}
            <div>
              <Label htmlFor="template" className="text-gray-800">Template Name</Label>
              {templatesLoading ? (
                <div className="flex items-center justify-center h-10 border border-gray-200 rounded-md bg-gray-50">
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2" />
                  <span className="text-sm text-gray-500">Loading templates...</span>
                </div>
              ) : (
                <select
                  id="template"
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                  required
                  className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="">Select a template</option>
                  {templates.map((tmpl) => (
                    <option key={tmpl.id} value={tmpl.name}>
                      {tmpl.name}
                    </option>
                  ))}
                </select>
              )}
              {!templatesLoading && templates.length === 0 && selectedCustomer && selectedSubAccount && (
                <p className="text-xs text-gray-500 mt-1">No templates found. Create a template first.</p>
              )}
              {!selectedCustomer || !selectedSubAccount && (
                <p className="text-xs text-gray-500 mt-1">Please select MCC and Customer in the sidebar to load templates.</p>
              )}
            </div>

            {/* Campaign Name (must be unique) */}
            <div>
              <Label htmlFor="campaignName" className="text-gray-800">Bulk Campaign Name</Label>
              <Input
                id="campaignName"
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
                placeholder=""
                required
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Budget */}
            <div>
              <Label htmlFor="budget" className="text-gray-800">Budget per Campaign (USD)</Label>
              <Input
                id="budget"
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder=""
                required
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Start Date */}
            <div>
              <Label htmlFor="startDate" className="text-gray-800">Start Date (YYYY-MM-DD)</Label>
              <Input
                id="startDate"
                type="text"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                placeholder=""
                required
                className="bg-white border-gray-200 text-gray-800"
              />
              <p className="text-xs text-gray-500 mt-1">Format: YYYY-MM-DD (e.g., 2025-08-27)</p>
            </div>

            {/* End Date */}
            <div>
              <Label htmlFor="endDate" className="text-gray-800">End Date (YYYY-MM-DD)</Label>
              <Input
                id="endDate"
                type="text"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                placeholder=""
                required
                className="bg-white border-gray-200 text-gray-800"
              />
              <p className="text-xs text-gray-500 mt-1">Format: YYYY-MM-DD (e.g., 2025-12-31)</p>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loading}
            >
              {loading ? "Creating Campaigns..." : "Create Bulk Campaigns"}
            </Button>
          </div>

          {/* Feedback */}
          {feedback && (
            <div className={`text-center mt-4 text-sm font-medium p-3 rounded-md ${feedbackType === 'success' ? 'text-green-700 bg-green-50' : 'text-red-700 bg-red-50'}`}>
              {feedback}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </div>
    </div>
    </div>
  );
};

export default BulkCampaignForm;