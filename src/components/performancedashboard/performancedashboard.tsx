// "use client";
// import React, { useEffect, useMemo, useState } from "react";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import {
//   RefreshCw,
//   TrendingUp,
//   Eye,
//   MousePointer,
//   DollarSign,
//   Target,
//   Calendar,
//   Filter,
//   AlertTriangle,
//   X,
// } from "lucide-react";
// import {
//   LineChart,
//   Line,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
// } from "recharts";
// import Sidebar from "@/components/Sidebar";
// import { fetchCampaignPerformance } from "@/lib/api";

// const PerformanceDashboard = () => {
//    const [mounted, setMounted] = useState(false);
//   const [account, setAccount] = useState("");
//   const [campaignName, setCampaignName] = useState("");
//   const [isRefreshing, setIsRefreshing] = useState(false);
//   const [sidebarOpen, setSidebarOpen] = useState(true);
//   const [selectedCustomer, setSelectedCustomer] = useState("");
//   const [selectedSubAccount, setSelectedSubAccount] = useState("");
//   const [availableCampaigns, setAvailableCampaigns] = useState<string[]>([]);
//   const [feedback, setFeedback] = useState<string | null>(null); // ✅ NEW
//  const [tempStartDate, setTempStartDate] = useState("2025-01-01");
//   const [tempEndDate, setTempEndDate] = useState("2025-01-31");
//   const [startDate, setStartDate] = useState("2025-01-01");
//   const [endDate, setEndDate] = useState("2025-01-31");
//   const [showDatePicker, setShowDatePicker] = useState(false);
//   const [datePickerComplete, setDatePickerComplete] = useState(true);
//   const [allCampaigns, setAllCampaigns] = useState<any[]>([]);


//   // live data from API
//   const [totals, setTotals] = useState<any>(null);
//   const [campaigns, setCampaigns] = useState<any[]>([]);
//   const [trendSeries, setTrendSeries] = useState<
//     Array<{ dateLabel: string; clicks: number; cost: number }>
//   >([]);
 
//     useEffect(() => {
//     setMounted(true);
//   }, []);
//   // helper to parse numbers like "2.22K"
//   const parseNumber = (val: string): number => {
//     if (!val) return 0;
//     const v = String(val).trim().replace(/[$,%]/g, "");
//     const isK = /k$/i.test(v);
//     const base = parseFloat(v.replace(/k$/i, ""));
//     if (isNaN(base)) return 0;
//     return isK ? base * 1000 : base;
//   };

//   const clearData = () => {
//     setTotals(null);
//     setCampaigns([]);
//     setTrendSeries([]);
//   };
  
//     const areDatesValid = (start: string, end: string): boolean => {
//     return Boolean(start && end && start.length === 10 && end.length === 10 && start <= end);
//   };
//   // const loadPerformance = async () => {
//   //    if (!mounted) return; 
//   //   setIsRefreshing(true);
//   //   setFeedback(null); // clear any previous message

//   //   try {
//   //     const mccId = localStorage.getItem("selectedCustomer") || "";
//   //     // prefer manually chosen `account`, else sidebar-selected subaccount
//   //     const customerId = account || localStorage.getItem("selectedSubAccount") || "";

//   //     // ✅ validation: show message if not selected
//   //     if (!mccId || !customerId) {
//   //       setFeedback("Please select  Customer  account in the sidebar.");
//   //       clearData();
//   //       return; // early exit
//   //     }

//   //     const data = await fetchCampaignPerformance({
//   //       mccId,
//   //       customerId,
//   //       startDate,
//   //       endDate,
//   //       campaignName: campaignName.trim() ? campaignName : undefined,
//   //     });

//   //     setTotals(data.totals);
//   //     setCampaigns(data.campaigns || []);

//   //     const trend = (data.campaigns || []).map((c: any, idx: number) => ({
//   //       dateLabel: `Day ${idx + 1}`,
//   //       clicks: parseNumber(c.clicks),
//   //       cost: parseNumber(c.cost),
//   //     }));
//   //     setTrendSeries(trend);
//   //     setFeedback(null);
//   //   } catch (err: any) {
//   //     console.error("Error loading performance:", err);
//   //     setFeedback(
//   //       err?.message
//   //         ? `Failed to load performance: ${err.message}`
//   //         : "Failed to load performance. Please try again."
//   //     );
//   //     clearData();
//   //   } finally {
//   //     setIsRefreshing(false);
//   //   }
//   // };

//   const loadPerformance = async () => {
//       if (!mounted) return;
//         if (!areDatesValid(startDate, endDate)) {
//       console.log("Skipping load - dates not complete:", { startDate, endDate });
//       return;
//     }
//   setIsRefreshing(true);
//   setFeedback(null);

//   try {
//     const mccId = mounted ? localStorage.getItem("selectedCustomer") || "" : "";
//     const customerId = account || (mounted ? localStorage.getItem("selectedSubAccount") || "" : "");

//     if (!mccId || !customerId) {
//       setFeedback("Please select Customer account in the sidebar.");
//       clearData();
//       return;
//     }

//     // First, fetch all campaigns (without filter) to populate dropdown
//     const allCampaignsData = await fetchCampaignPerformance({
//       mccId,
//       customerId,
//       startDate,
//       endDate,
//       // Don't pass campaignName here to get all campaigns
//     });
    
//     // Store all campaigns for dropdown
//     setAllCampaigns(allCampaignsData.campaigns || []);

//     // Then fetch filtered data if a specific campaign is selected
//     const data = campaignName.trim() 
//       ? await fetchCampaignPerformance({
//           mccId,
//           customerId,
//           startDate,
//           endDate,
//           campaignName: campaignName.trim(),
//         })
//       : allCampaignsData;

//     setTotals(data.totals);
//     setCampaigns(data.campaigns || []);

//     const trend = (data.campaigns || []).map((c: any, idx: number) => ({
//       dateLabel: `Day ${idx + 1}`,
//       clicks: parseNumber(c.clicks),
//       cost: parseNumber(c.cost),
//     }));
//     setTrendSeries(trend);
//     setFeedback(null);
//   } catch (err: any) {
//     console.error("Error loading performance:", err);
//     setFeedback(
//       err?.message
//         ? `Failed to load performance: ${err.message}`
//         : "Failed to load performance. Please try again."
//     );
//     clearData();
//   } finally {
//     setIsRefreshing(false);
//   }
// };

//   //   if (!areDatesValid(tempStartDate, tempEndDate)) {
//   //     setFeedback("Please select valid start and end dates.");
//   //     return;
//   //   }
    
//   //   setStartDate(tempStartDate);
//   //   setEndDate(tempEndDate);
//   //   setDatePickerComplete(true);
//   //   setShowDatePicker(false);
//   //   // loadPerformance will be called automatically by useEffect
//   // };

//   // Clear dates function
//   const clearDateRange = () => {
//     setTempStartDate("");
//     setTempEndDate("");
//     setDatePickerComplete(false);
//   };

//    useEffect(() => {
//     if (!mounted) return;
    
//     // Only load if all required data is available and dates are valid
//     if (selectedCustomer && selectedSubAccount && areDatesValid(startDate, endDate)) {
//       loadPerformance();
//     }
//   }, [mounted, selectedCustomer, selectedSubAccount, account, campaignName, startDate, endDate]);


//    useEffect(() => {
//     setDatePickerComplete(areDatesValid(tempStartDate, tempEndDate));
//   }, [tempStartDate, tempEndDate]);
//   // Auto-apply dates when both are selected
// useEffect(() => {
//   if (mounted && areDatesValid(tempStartDate, tempEndDate)) {
//     const timeoutId = setTimeout(() => {
//       setStartDate(tempStartDate);
//       setEndDate(tempEndDate);
//       setDatePickerComplete(true);
//     }, 500);
    
//     return () => clearTimeout(timeoutId);
//   }
// }, [tempStartDate, tempEndDate, mounted]);
// // Auto-close date picker when both dates are selected
// useEffect(() => {
//   if (areDatesValid(tempStartDate, tempEndDate)) {
//     const timeoutId = setTimeout(() => {
//       setShowDatePicker(false);
//     }, 1000); // Close after 1 second
    
//     return () => clearTimeout(timeoutId);
//   }
// }, [tempStartDate, tempEndDate]);


//   useEffect(() => {
//     setTempStartDate(startDate);
//     setTempEndDate(endDate);
//   }, [startDate, endDate]);


//   useEffect(() => {
//   if (allCampaigns && allCampaigns.length > 0) {
//     const uniqueCampaigns = [...new Set(allCampaigns.map((c) => c.name))].filter(Boolean);
//     setAvailableCampaigns(uniqueCampaigns);
//   } else {
//     setAvailableCampaigns([]);
//   }
// }, [allCampaigns]);

//   useEffect(() => {
//      if (!mounted) return; 
//     const savedCustomer = localStorage.getItem("selectedCustomer") || "";
//     const savedSubAccount = localStorage.getItem("selectedSubAccount") || "";
//     setSelectedCustomer(savedCustomer);
//     setSelectedSubAccount(savedSubAccount);

//     const handleStorageChange = (e: StorageEvent) => {
//       if (e.key === "selectedCustomer") {
//         setSelectedCustomer(e.newValue || "");
//       }
//       if (e.key === "selectedSubAccount") {
//         setSelectedSubAccount(e.newValue || "");
//         setAccount(e.newValue || "");
//       }
//     };

//     window.addEventListener("storage", handleStorageChange);
//     return () => window.removeEventListener("storage", handleStorageChange);
//   }, []);

//   // const handleAccountChange = () => {
//   //     const newCustomer = localStorage.getItem("selectedCustomer") || "";
//   //     const newSubAccount = localStorage.getItem("selectedSubAccount") || "";
//   //     setSelectedCustomer(newCustomer);
//   //     setSelectedSubAccount(newSubAccount);
//   //     setAccount(newSubAccount);
//   //   };

//   //   window.addEventListener("storage", handleStorageChange);
//   //   window.addEventListener("accountChanged", handleAccountChange);
    
//   //   return () => {
//   //     window.removeEventListener("storage", handleStorageChange);
//   //     window.removeEventListener("accountChanged", handleAccountChange);
//   //   };
//   // }, [mounted]);

//   const metrics = useMemo(() => {
//     const t = totals;
//     return [
//       { label: "Total Impressions", value: t?.impressions || "0", icon: Eye, color: "text-blue-600", bgColor: "bg-blue-50" },
//       { label: "Total Clicks", value: t?.clicks || "0", icon: MousePointer, color: "text-green-600", bgColor: "bg-green-50" },
//       { label: "Average CTR", value: t?.ctr || "0%", icon: Target, color: "text-orange-600", bgColor: "bg-orange-50" },
//       { label: "Conversions", value: t?.conversions || "0", icon: TrendingUp, color: "text-emerald-600", bgColor: "bg-emerald-50" },
//       { label: "Average CPC", value: t?.avg_cpc || "$0.00", icon: DollarSign, color: "text-red-600", bgColor: "bg-red-50" },
//     ];
//   }, [totals]);

//    if (!mounted) {
//     return (
//       <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
//         <div className="flex-1 flex items-center justify-center">
//           <div className="text-center">
//             <div className="h-8 w-8 rounded-full border-2 border-gray-400 border-t-transparent animate-spin mx-auto mb-4" />
//             <p className="text-gray-600">Loading dashboard...</p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
//       <Sidebar
//         isOpen={sidebarOpen}
//         onToggle={() => setSidebarOpen(!sidebarOpen)}
//         onClose={() => setSidebarOpen(false)}
//       />

//       <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-16"}`}>
//         <div className="flex justify-center items-start min-h-screen pt-10 px-4 max-w-full overflow-hidden">
//           <div className="max-w-7xl mx-auto space-y-8 w-full">
//             {/* ---- FEEDBACK BANNER ---- */}
//             {feedback && (
//               <div
//                 className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 shadow-sm flex items-start gap-3"
//                 role="alert"
//                 aria-live="polite"
//               >
//                 <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
//                 <div className="flex-1">{feedback}</div>
//                 <button
//                   aria-label="Dismiss"
//                   onClick={() => setFeedback(null)}
//                   className="p-1 rounded-md hover:bg-amber-100"
//                 >
//                   <X className="h-4 w-4" />
//                 </button>
//               </div>
//             )}

//             {/* Header */}
//             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
//               <div>
//                 <h1 className="text-3xl font-bold text-gray-900">Google Ads Dashboard</h1>
//                 <p className="text-gray-600 mt-1">Monitor and manage your campaigns across all accounts</p>
//               </div>
//               <Button
//                 variant="outline"
//                 onClick={loadPerformance}
//                 disabled={isRefreshing}
//                 className="gap-2 border-gray-200"
//                 title="Reload data"
//               >
//                 <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
//                 {isRefreshing ? "Loading..." : "Refresh"}
//               </Button>
//             </div>

//             {/* Filters */}
//             {/* <Card className="shadow-sm border-0 bg-white/70 backdrop-blur-sm relative z-10">
//               <CardContent className="p-6">
//                 <div className="flex items-center gap-2 mb-4">
//                   <Filter className="w-5 h-5 text-gray-600" />
//                   <h3 className="font-semibold text-gray-900">Filters & Controls</h3>
//                 </div>
//                 <div className="flex justify-between items-center gap-4 flex-wrap">
               

//                   <div className="flex-1 min-w-[220px]">
//   <select
//     value={campaignName}
//     onChange={(e) => setCampaignName(e.target.value)}
//     className="w-full max-w-xs px-3 py-2 border border-gray-200 rounded-md focus:border-blue-400 focus:ring-blue-400 focus:ring-2 focus:ring-opacity-20 outline-none bg-white"
//   >
//     <option value="">All Campaigns</option>
//     {availableCampaigns.map((campaign, index) => (
//       <option key={`${campaign}-${index}`} value={campaign}>
//         {campaign}
//       </option>
//     ))}
//   </select>
//   {campaignName && (
//     <p className="text-xs text-gray-500 mt-1">
//       Filtered by: <span className="font-medium">{campaignName}</span>
//     </p>
//   )}
// </div>
//                   <div className="relative date-picker-container">
//                     <Button
//                       variant="outline"
//                       onClick={() => setShowDatePicker(!showDatePicker)}
//                       className="flex items-center gap-2 border-gray-200 hover:bg-gray-50"
//                     >
//                       <Calendar className="w-4 h-4" />
//                       {startDate && endDate
//                         ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
//                         : "Select Date Range"}
//                     </Button>

//                     {showDatePicker && (
//                       <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-[101] min-w-[320px]">
//                         <div className="space-y-4">
//                           <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                               Start Date
//                             </label>
//                             <Input
//                               type="date"
//                               value={startDate}
//                               onChange={(e) => setStartDate(e.target.value)}
//                               disabled={isRefreshing}
//                             />
//                           </div>
//                           <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                               End Date
//                             </label>
//                             <Input
//                               type="date"
//                               value={endDate}
//                               min={startDate}
//                               onChange={(e) => setEndDate(e.target.value)}
//                               disabled={isRefreshing}
//                             />
//                           </div>
//                           <div className="flex justify-end gap-2 pt-2 border-t">
//                             <Button
//                               variant="outline"
//                               size="sm"
//                               onClick={() => {
//                                 setStartDate("");
//                                 setEndDate("");
//                               }}
//                               disabled={isRefreshing}
//                             >
//                               Clear
//                             </Button>
//                             <Button
//                               size="sm"
//                               onClick={() => {
//                                 setShowDatePicker(false);
//                                 loadPerformance();
//                               }}
//                               className="bg-blue-600 hover:bg-blue-700 text-white"
//                               disabled={isRefreshing}
//                             >
//                               {isRefreshing ? "Applying..." : "Apply"}
//                             </Button>
//                           </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               </CardContent>
//             </Card> */}

//                <Card className="shadow-sm border-0 bg-white/70 backdrop-blur-sm relative z-10">
//               <CardContent className="p-6">
//                 <div className="flex items-center gap-2 mb-4">
//                   <Filter className="w-5 h-5 text-gray-600" />
//                   <h3 className="font-semibold text-gray-900">Filters & Controls</h3>
//                 </div>
//                 <div className="flex justify-between items-center gap-4 flex-wrap">
//                   {/* Campaign dropdown */}
//                   <div className="flex-1 min-w-[220px]">
//                     <select
//                       value={campaignName}
//                       onChange={(e) => setCampaignName(e.target.value)}
//                       className="w-full max-w-xs px-3 py-2 border border-gray-200 rounded-md focus:border-blue-400 focus:ring-blue-400 focus:ring-2 focus:ring-opacity-20 outline-none bg-white"
//                       disabled={!areDatesValid(startDate, endDate)}
//                     >
//                       <option value="">
//                         {!areDatesValid(startDate, endDate) 
//                           ? "Select date range first" 
//                           : `All Campaigns (${availableCampaigns.length})`
//                         }
//                       </option>
//                       {availableCampaigns.map((campaign, index) => (
//                         <option key={`${campaign}-${index}`} value={campaign}>
//                           {campaign}
//                         </option>
//                       ))}
//                     </select>
//                     {campaignName && (
//                       <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
//                         <Filter className="w-3 h-3" />
//                         Showing: <span className="font-medium">{campaignName}</span>
//                         <button
//                           onClick={() => setCampaignName("")}
//                           className="ml-1 text-gray-400 hover:text-gray-600"
//                           title="Clear filter"
//                         >
//                           <X className="w-3 h-3" />
//                         </button>
//                       </p>
//                     )}
//                   </div>

//                   {/* Enhanced Date range picker */}
//                   <div className="relative date-picker-container">
//                     <Button
//                       variant="outline"
//                       onClick={() => setShowDatePicker(!showDatePicker)}
//                       className={`flex items-center gap-2 border-gray-200 hover:bg-gray-50 ${
//                         !areDatesValid(startDate, endDate) ? 'border-amber-300 bg-amber-50' : ''
//                       }`}
//                     >
//                       <Calendar className="w-4 h-4" />
//                       {areDatesValid(startDate, endDate)
//                         ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
//                         : "⚠️ Select Date Range"}
//                     </Button>

//                     {showDatePicker && (
//                       <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-[101] min-w-[320px]">
//                         <div className="space-y-4">
//                           <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                               Start Date *
//                             </label>
//                             <Input
//                               type="date"
//                               value={tempStartDate}
//                               onChange={(e) => setTempStartDate(e.target.value)}
//                               className={`${!tempStartDate ? 'border-red-300' : ''}`}
//                               disabled={isRefreshing}
//                             />
//                           </div>
//                           <div>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                               End Date *
//                             </label>
//                             <Input
//                               type="date"
//                               value={tempEndDate}
//                               min={tempStartDate}
//                               onChange={(e) => setTempEndDate(e.target.value)}
//                               className={`${!tempEndDate ? 'border-red-300' : ''}`}
//                               disabled={isRefreshing}
//                             />
//                           </div>
                          
                          
//                           {/* Date validation message */}
//                           {!areDatesValid(tempStartDate, tempEndDate) && (tempStartDate || tempEndDate) && (
//                             <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
//                               ⚠️ Please select both start and end dates
//                             </div>
//                           )}
                          
//                           {/* <div className="flex justify-end gap-2 pt-2 border-t">
//                             <Button
//                               variant="outline"
//                               size="sm"
//                               onClick={clearDateRange}
//                               disabled={isRefreshing}
//                             >
//                               Clear
//                             </Button>
//                             <Button
//                               size="sm"
//                               // onClick={applyDateRange}
//                               className={`text-white ${
//                                 areDatesValid(tempStartDate, tempEndDate)
//                                   ? 'bg-blue-600 hover:bg-blue-700'
//                                   : 'bg-gray-400 cursor-not-allowed'
//                               }`}
//                               disabled={isRefreshing || !areDatesValid(tempStartDate, tempEndDate)}
//                             >
//                               {isRefreshing ? "Applying..." : "Apply Dates"}
//                             </Button>
//                           </div> */}

//                           <div className="flex justify-between items-center pt-2 border-t">
//   <div className="text-xs text-gray-500">
//     {areDatesValid(tempStartDate, tempEndDate) 
//       ? "✓ Dates will auto-apply" 
//       : "Select both dates"}
//   </div>
//   <Button
//     variant="outline"
//     size="sm"
//     onClick={clearDateRange}
//     disabled={isRefreshing}
//   >
//     Clear
//   </Button>
// </div>
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 </div>
                
//                 {/* Status indicator */}
//                 {!areDatesValid(startDate, endDate) && (
//                   <div className="mt-4 text-sm text-amber-600 bg-amber-50 p-3 rounded-lg flex items-center gap-2">
//                     <Calendar className="w-4 h-4" />
//                     <span>Please select a complete date range to load performance data.</span>
//                   </div>
//                 )}
//               </CardContent>
//             </Card>


        
//             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 relative z-0">
//               {metrics.map((metric, index) => {
//                 const IconComponent = metric.icon;
//                 return (
//                   <Card
//                     key={index}
//                     className="hover:shadow-lg transition-all duration-200 border-0 shadow-sm bg-white/80 backdrop-blur-sm"
//                   >
//                     <CardContent className="p-6">
//                       <div className="flex items-center justify-between">
//                         <div className={`p-3 rounded-lg ${metric.bgColor}`}>
//                           <IconComponent className={`w-6 h-6 ${metric.color}`} />
//                         </div>
//                       </div>
//                       <div className="mt-4">
//                         <p className="text-2xl font-bold text-gray-900">
//                           {isRefreshing ? (
//                             <span className="inline-block h-6 w-24 rounded bg-gray-200 animate-pulse" />
//                           ) : (
//                             metric.value
//                           )}
//                         </p>
//                         <p className="text-sm text-gray-600 mt-1">{metric.label}</p>
//                       </div>
//                     </CardContent>
//                   </Card>
//                 );
//               })}
//             </div>

        
//             <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
//               <CardHeader className="pb-2">
//                 <CardTitle className="text-lg font-semibold text-gray-900">
//                   Performance Trends
//                 </CardTitle>
//               </CardHeader>
//               <CardContent>
//                 <div className={`relative ${isRefreshing ? "opacity-70" : ""}`}>
//                   <ResponsiveContainer width="100%" height={300}>
//                     <LineChart data={trendSeries}>
//                       <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
//                       <XAxis dataKey="dateLabel" stroke="#6b7280" />
//                       <YAxis stroke="#6b7280" />
//                       <Tooltip
//                         contentStyle={{
//                           backgroundColor: "white",
//                           border: "1px solid #e5e7eb",
//                           borderRadius: "8px",
//                           boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
//                         }}
//                       />
//                       <Line
//                         type="monotone"
//                         dataKey="clicks"
//                         stroke="#3b82f6"
//                         strokeWidth={3}
//                         dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
//                       />
//                       <Line
//                         type="monotone"
//                         dataKey="cost"
//                         stroke="#10b981"
//                         strokeWidth={3}
//                         dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
//                       />
//                     </LineChart>
//                   </ResponsiveContainer>
//                   {isRefreshing && (
//                     <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
//                       <div className="flex items-center gap-2 rounded-full px-3 py-1 bg-white/90 border">
//                         <div className="h-4 w-4 rounded-full border-2 border-gray-400 border-t-transparent animate-spin" />
//                         <span className="text-sm text-gray-700">Updating chart…</span>
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               </CardContent>
//             </Card>
//           </div>
//         </div>
//       </div>

//       {/* ---- GLOBAL LOADING OVERLAY ---- */}
//       {isRefreshing && (
//         <div className="fixed inset-0 z-[200] bg-white/40 backdrop-blur-sm flex items-center justify-center">
//           <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white border shadow-sm">
//             <div className="h-5 w-5 rounded-full border-2 border-gray-400 border-t-transparent animate-spin" />
//             <span className="text-sm text-gray-700">Loading performance…</span>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default PerformanceDashboard;



"use client";
import React, { useEffect, useMemo, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  RefreshCw,
  TrendingUp,
  Eye,
  MousePointer,
  DollarSign,
  Target,
  Calendar,
  Filter,
  AlertTriangle,
  X,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import Sidebar from "@/components/Sidebar";
import { fetchCampaignPerformance } from "@/lib/api";

const PerformanceDashboard = () => {
  const [mounted, setMounted] = useState(false);
  const [account, setAccount] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedSubAccount, setSelectedSubAccount] = useState("");
  const [availableCampaigns, setAvailableCampaigns] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [tempStartDate, setTempStartDate] = useState("2025-01-31");
  const [tempEndDate, setTempEndDate] = useState("2025-08-31");
  const [startDate, setStartDate] = useState("2025-01-31");
  const [endDate, setEndDate] = useState("2025-08-31");
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerComplete, setDatePickerComplete] = useState(true);
  const [allCampaigns, setAllCampaigns] = useState<any[]>([]);

  // live data from API
  const [totals, setTotals] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [trendSeries, setTrendSeries] = useState<
    Array<{ dateLabel: string; clicks: number; cost: number }>
  >([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // helper to parse numbers like "2.22K"
  const parseNumber = (val: string): number => {
    if (!val) return 0;
    const v = String(val).trim().replace(/[$,%]/g, "");
    const isK = /k$/i.test(v);
    const base = parseFloat(v.replace(/k$/i, ""));
    if (isNaN(base)) return 0;
    return isK ? base * 1000 : base;
  };

  const clearData = () => {
    setTotals(null);
    setCampaigns([]);
    setTrendSeries([]);
  };

  const areDatesValid = (start: string, end: string): boolean => {
    return Boolean(start && end && start.length === 10 && end.length === 10 && start <= end);
  };

  // ✅ Enhanced loadPerformance function with better error handling and auto-reload
  
  const loadPerformance = useCallback(async (showLoadingOverlay = false) => {
    if (!mounted) return;
    
    if (!areDatesValid(startDate, endDate)) {
      console.log("Skipping load - dates not complete:", { startDate, endDate });
      return;
    }

   setIsLoading(true);
if (showLoadingOverlay) {
  setIsRefreshing(true);
}
    setFeedback(null);

    try {
      const mccId = mounted ? localStorage.getItem("selectedCustomer") || "" : "";
      const customerId = account || (mounted ? localStorage.getItem("selectedSubAccount") || "" : "");

      if (!mccId || !customerId) {
        setFeedback("Please select Customer account in the sidebar.");
        clearData();
        return;
      }

      // First, fetch all campaigns (without filter) to populate dropdown
      const allCampaignsData = await fetchCampaignPerformance({
        mccId,
        customerId,
        startDate,
        endDate,
      });
      
      // Store all campaigns for dropdown
      setAllCampaigns(allCampaignsData.campaigns || []);

      // Then fetch filtered data if a specific campaign is selected
      const data = campaignName.trim() 
        ? await fetchCampaignPerformance({
            mccId,
            customerId,
            startDate,
            endDate,
            campaignName: campaignName.trim(),
          })
        : allCampaignsData;

      setTotals(data.totals);
      setCampaigns(data.campaigns || []);

      const trend = (data.campaigns || []).map((c: any, idx: number) => ({
        dateLabel: `Day ${idx + 1}`,
        clicks: parseNumber(c.clicks),
        cost: parseNumber(c.cost),
      }));
      setTrendSeries(trend);
      setFeedback(null);
    } catch (err: any) {
      console.error("Error loading performance:", err);
      setFeedback(
        err?.message
          ? `Failed to load performance: ${err.message}`
          : "Failed to load performance. Please try again."
      );
      clearData();
   } finally {
  setIsLoading(false);
  if (showLoadingOverlay) {
    setIsRefreshing(false);
  }
}
  }, [mounted, account, campaignName, startDate, endDate]);

  // Clear dates function
  const clearDateRange = () => {
    setTempStartDate("");
    setTempEndDate("");
    setDatePickerComplete(false);
  };

  // ✅ Enhanced useEffect for auto-loading with proper dependencies
  useEffect(() => {
    if (!mounted) return;
    
    // Only load if all required data is available and dates are valid
    if (selectedCustomer && selectedSubAccount && areDatesValid(startDate, endDate)) {
      console.log("Auto-loading performance data...", {
        selectedCustomer,
        selectedSubAccount,
        account,
        campaignName,
        startDate,
        endDate
      });
      loadPerformance(false); // Don't show loading overlay for auto-reload
    } else {
      // Clear data if requirements aren't met
      clearData();
      setAvailableCampaigns([]);
    }
  }, [mounted, selectedCustomer, selectedSubAccount, account, campaignName, startDate, endDate, loadPerformance]);

  useEffect(() => {
    setDatePickerComplete(areDatesValid(tempStartDate, tempEndDate));
  }, [tempStartDate, tempEndDate]);

  // Auto-apply dates when both are selected
  useEffect(() => {
    if (mounted && areDatesValid(tempStartDate, tempEndDate)) {
      const timeoutId = setTimeout(() => {
        setStartDate(tempStartDate);
        setEndDate(tempEndDate);
        setDatePickerComplete(true);
      }, 500);
      
      return () => clearTimeout(timeoutId);
    }
  }, [tempStartDate, tempEndDate, mounted]);

  // Auto-close date picker when both dates are selected
  useEffect(() => {
    if (areDatesValid(tempStartDate, tempEndDate)) {
      const timeoutId = setTimeout(() => {
        setShowDatePicker(false);
      }, 1000);
      
      return () => clearTimeout(timeoutId);
    }
  }, [tempStartDate, tempEndDate]);

  useEffect(() => {
    setTempStartDate(startDate);
    setTempEndDate(endDate);
  }, [startDate, endDate]);

  // ✅ Enhanced campaigns dropdown population
  useEffect(() => {
    if (allCampaigns && allCampaigns.length > 0) {
      const uniqueCampaigns = [...new Set(allCampaigns.map((c) => c.name))].filter(Boolean);
      setAvailableCampaigns(uniqueCampaigns);
    } else {
      setAvailableCampaigns([]);
    }
  }, [allCampaigns]);

  // ✅ Enhanced localStorage monitoring with immediate data reload
  useEffect(() => {
    if (!mounted) return;
    
    const savedCustomer = localStorage.getItem("selectedCustomer") || "";
    const savedSubAccount = localStorage.getItem("selectedSubAccount") || "";
    setSelectedCustomer(savedCustomer);
    setSelectedSubAccount(savedSubAccount);
    setAccount(savedSubAccount);

    const handleStorageChange = (e: StorageEvent) => {
      console.log("Storage changed:", e.key, e.newValue);
      
      if (e.key === "selectedCustomer") {
        const newCustomer = e.newValue || "";
        setSelectedCustomer(newCustomer);
        // Clear campaign selection when customer changes
        setCampaignName("");
        console.log("Customer changed, will auto-reload data");
      }
      
      if (e.key === "selectedSubAccount") {
        const newSubAccount = e.newValue || "";
        setSelectedSubAccount(newSubAccount);
        setAccount(newSubAccount);
        // Clear campaign selection when sub-account changes
        setCampaignName("");
        console.log("Sub-account changed, will auto-reload data");
      }
    };

    // ✅ Listen for custom events from sidebar
    const handleAccountChange = () => {
      console.log("Account changed via custom event");
      const newCustomer = localStorage.getItem("selectedCustomer") || "";
      const newSubAccount = localStorage.getItem("selectedSubAccount") || "";
      setSelectedCustomer(newCustomer);
      setSelectedSubAccount(newSubAccount);
      setAccount(newSubAccount);
      setCampaignName(""); // Clear campaign selection
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("accountChanged", handleAccountChange);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("accountChanged", handleAccountChange);
    };
  }, [mounted]);

  // ✅ Manual refresh with loading overlay
  const handleManualRefresh = () => {
    loadPerformance(true); // Show loading overlay for manual refresh
  };

  const metrics = useMemo(() => {
    const t = totals;
    return [
      { label: "Total Impressions", value: t?.impressions || "0", icon: Eye, color: "text-blue-600", bgColor: "bg-blue-50" },
      { label: "Total Clicks", value: t?.clicks || "0", icon: MousePointer, color: "text-green-600", bgColor: "bg-green-50" },
      { label: "Average CTR", value: t?.ctr || "0%", icon: Target, color: "text-orange-600", bgColor: "bg-orange-50" },
      { label: "Conversions", value: t?.conversions || "0", icon: TrendingUp, color: "text-emerald-600", bgColor: "bg-emerald-50" },
      { label: "Average CPC", value: t?.avg_cpc || "$0.00", icon: DollarSign, color: "text-red-600", bgColor: "bg-red-50" },
    ];
  }, [totals]);

  if (!mounted) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="h-8 w-8 rounded-full border-2 border-gray-400 border-t-transparent animate-spin mx-auto mb-4" />
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onClose={() => setSidebarOpen(false)}
      />

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-16"}`}>
        <div className="flex justify-center items-start min-h-screen pt-10 px-4 max-w-full overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-8 w-full">
            {/* ---- FEEDBACK BANNER ---- */}
            {feedback && (
              <div
                className="w-full rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-800 shadow-sm flex items-start gap-3"
                role="alert"
                aria-live="polite"
              >
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="flex-1">{feedback}</div>
                <button
                  aria-label="Dismiss"
                  onClick={() => setFeedback(null)}
                  className="p-1 rounded-md hover:bg-amber-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Google Ads Dashboard</h1>
                <p className="text-gray-600 mt-1">Monitor and manage your campaigns across all accounts</p>
                {/* ✅ Show current selections */}
                {/* <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                  {selectedCustomer && (
                    <span className="bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                      Customer: {selectedCustomer}
                    </span>
                  )}
                  {selectedSubAccount && (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full">
                      Account: {selectedSubAccount}
                    </span>
                  )}
                </div> */}
              </div>
              {/* <Button
                variant="outline"
                onClick={handleManualRefresh}
                disabled={isRefreshing}
                className="gap-2 border-gray-200"
                title="Manual reload with loading overlay"
              >
                <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
                {isRefreshing ? "Loading..." : "Refresh"}
              </Button> */}
            </div>

            {/* Filters */}
            <Card className="shadow-sm border-0 bg-white/70 backdrop-blur-sm relative z-10">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Filter className="w-5 h-5 text-gray-600" />
                  <h3 className="font-semibold text-gray-900">Filters & Controls</h3>
                  {/* ✅ Show auto-reload status */}
                  <div className="ml-auto text-xs text-gray-500 flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    Auto-reload enabled
                  </div>
                </div>
                <div className="flex justify-between items-center gap-4 flex-wrap">
                  {/* Campaign dropdown */}
                  <div className="flex-1 min-w-[220px]">
                    <select
                      value={campaignName}
                      onChange={(e) => {
                        setCampaignName(e.target.value);
                        console.log("Campaign changed to:", e.target.value);
                      }}
                      className="w-full max-w-xs px-3 py-2 border border-gray-200 rounded-md focus:border-blue-400 focus:ring-blue-400 focus:ring-2 focus:ring-opacity-20 outline-none bg-white"
                      disabled={!areDatesValid(startDate, endDate) || !selectedCustomer || !selectedSubAccount}
                    >
                      <option value="">
                        {!selectedCustomer || !selectedSubAccount
                          ? "Select account first"
                          : !areDatesValid(startDate, endDate) 
                          ? "Select date range first" 
                          : `All Campaigns (${availableCampaigns.length})`
                        }
                      </option>
                      {availableCampaigns.map((campaign, index) => (
                        <option key={`${campaign}-${index}`} value={campaign}>
                          {campaign}
                        </option>
                      ))}
                    </select>
                    {campaignName && (
                      <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                        <Filter className="w-3 h-3" />
                        Showing: <span className="font-medium">{campaignName}</span>
                        <button
                          onClick={() => setCampaignName("")}
                          className="ml-1 text-gray-400 hover:text-gray-600"
                          title="Clear filter"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </p>
                    )}
                  </div>

                  {/* Enhanced Date range picker */}
                  <div className="relative date-picker-container">
                    <Button
                      variant="outline"
                      onClick={() => setShowDatePicker(!showDatePicker)}
                      className={`flex items-center gap-2 border-gray-200 hover:bg-gray-50 ${
                        !areDatesValid(startDate, endDate) ? 'border-amber-300 bg-amber-50' : ''
                      }`}
                    >
                      <Calendar className="w-4 h-4" />
                      {areDatesValid(startDate, endDate)
                        ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
                        : "⚠️ Select Date Range"}
                    </Button>

                    {showDatePicker && (
                      <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-[101] min-w-[320px]">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Start Date *
                            </label>
                            <Input
                              type="date"
                              value={tempStartDate}
                              onChange={(e) => setTempStartDate(e.target.value)}
                              className={`${!tempStartDate ? 'border-red-300' : ''}`}
                              disabled={isRefreshing}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              End Date *
                            </label>
                            <Input
                              type="date"
                              value={tempEndDate}
                              min={tempStartDate}
                              onChange={(e) => setTempEndDate(e.target.value)}
                              className={`${!tempEndDate ? 'border-red-300' : ''}`}
                              disabled={isRefreshing}
                            />
                          </div>
                          
                          {/* Date validation message */}
                          {!areDatesValid(tempStartDate, tempEndDate) && (tempStartDate || tempEndDate) && (
                            <div className="text-xs text-amber-600 bg-amber-50 p-2 rounded">
                              ⚠️ Please select both start and end dates
                            </div>
                          )}
                          
                          <div className="flex justify-between items-center pt-2 border-t">
                            <div className="text-xs text-gray-500">
                              {areDatesValid(tempStartDate, tempEndDate) 
                                ? "✓ Dates will auto-apply" 
                                : "Select both dates"}
                            </div>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={clearDateRange}
                              disabled={isRefreshing}
                            >
                              Clear
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Status indicator */}
                {!areDatesValid(startDate, endDate) && (
                  <div className="mt-4 text-sm text-amber-600 bg-amber-50 p-3 rounded-lg flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Please select a complete date range to load performance data.</span>
                  </div>
                )}

                {/* ✅ Connection status indicator */}
                {(!selectedCustomer || !selectedSubAccount) && (
                  <div className="mt-4 text-sm text-red-600 bg-red-50 p-3 rounded-lg flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Please select both Customer and Account from the sidebar to load data.</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 relative z-0">
              {metrics.map((metric, index) => {
                const IconComponent = metric.icon;
                return (
                  <Card
                    key={index}
                    className="hover:shadow-lg transition-all duration-200 border-0 shadow-sm bg-white/80 backdrop-blur-sm"
                  >
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className={`p-3 rounded-lg ${metric.bgColor}`}>
                          <IconComponent className={`w-6 h-6 ${metric.color}`} />
                        </div>
                      </div>
                      <div className="mt-4">
                        <p className="text-2xl font-bold text-gray-900">
                          {!totals ? (
                            <span className="inline-block h-6 w-24 rounded bg-gray-200 animate-pulse" />
                          ) : (
                            metric.value
                          )}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">{metric.label}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Performance Chart */}
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Performance Trends
                  {campaignName && (
                    <span className="text-sm font-normal text-gray-600 ml-2">
                      - {campaignName}
                    </span>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={trendSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                      <XAxis dataKey="dateLabel" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "white",
                          border: "1px solid #e5e7eb",
                          borderRadius: "8px",
                          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="clicks"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
                        name="Clicks"
                      />
                      <Line
                        type="monotone"
                        dataKey="cost"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                        name="Cost"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                  
                  {/* ✅ Show loading state without blocking chart */}
                  {!totals && selectedCustomer && selectedSubAccount && areDatesValid(startDate, endDate) && (
                    <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="h-4 w-4 rounded-full border-2 border-gray-400 border-t-transparent animate-spin" />
                        <span className="text-sm text-gray-700">Loading chart data...</span>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* ✅ Campaigns Table */}
            {/* {campaigns.length > 0 && (
              <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-semibold text-gray-900">
                    Campaign Details ({campaigns.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b">
                          <th className="text-left p-2">Campaign</th>
                          <th className="text-right p-2">Impressions</th>
                          <th className="text-right p-2">Clicks</th>
                          <th className="text-right p-2">CTR</th>
                          <th className="text-right p-2">Cost</th>
                          <th className="text-right p-2">Conversions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {campaigns.map((camp, idx) => (
                          <tr key={idx} className="border-b hover:bg-gray-50">
                            <td className="p-2 font-medium">{camp.name}</td>
                            <td className="p-2 text-right">{camp.impressions}</td>
                            <td className="p-2 text-right">{camp.clicks}</td>
                            <td className="p-2 text-right">{camp.ctr}</td>
                            <td className="p-2 text-right">{camp.cost}</td>
                            <td className="p-2 text-right">{camp.conversions}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            )} */}
          </div>
        </div>
      </div>

      {/* ---- MANUAL REFRESH LOADING OVERLAY ---- */}
  {isLoading && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100]">
    <div className="bg-white p-6 rounded-lg shadow-lg flex items-center space-x-3">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      <p className="text-gray-700">Refreshing...</p>
    </div>
  </div>
)}

    </div>
  );
};

export default PerformanceDashboard;
