"use client";
import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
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


const getDefaultDateRange = () => {
  const today = new Date();
  const startOfYear = new Date(today.getFullYear(), 0, 1); 
  
  return {
    startDate: startOfYear.toISOString().split('T')[0], 
    endDate: today.toISOString().split('T')[0]
  };
};
 

const PerformanceDashboard = () => {

  const defaultDates = getDefaultDateRange();
  const [mounted, setMounted] = useState(false);
  const [account, setAccount] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  // const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedSubAccount, setSelectedSubAccount] = useState("");
  const [availableCampaigns, setAvailableCampaigns] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
const [tempStartDate, setTempStartDate] = useState(defaultDates.startDate);
const [tempEndDate, setTempEndDate] = useState(defaultDates.endDate);
const [startDate, setStartDate] = useState(defaultDates.startDate);
const [endDate, setEndDate] = useState(defaultDates.endDate);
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


  
  const loadPerformanceInProgressRef = useRef(false);
  const lastLoadKeyRef = useRef<string>('');

  const loadPerformance = useCallback(async (showLoadingOverlay = false) => {
    if (!mounted) return;
    
    if (!areDatesValid(startDate, endDate)) {
      console.log("Skipping load - dates not complete:", { startDate, endDate });
      return;
    }

    const mccId = mounted ? localStorage.getItem("selectedCustomer") || "" : "";
    const customerId = account || (mounted ? localStorage.getItem("selectedSubAccount") || "" : "");

    if (!mccId || !customerId) {
      setFeedback("Please select Customer account in the sidebar.");
      clearData();
      return;
    }

    // Request deduplication: prevent multiple simultaneous calls with same params
    const loadKey = `${mccId}_${customerId}_${startDate}_${endDate}_${campaignName || 'all'}`;
    if (loadPerformanceInProgressRef.current || lastLoadKeyRef.current === loadKey) {
      console.log('Performance load already in progress or duplicate request, skipping');
      return;
    }

    loadPerformanceInProgressRef.current = true;
    lastLoadKeyRef.current = loadKey;
    setIsLoading(true);
    if (showLoadingOverlay) {
      setIsRefreshing(true);
    }
    setFeedback(null);

    try {
      // If campaign name is selected, only fetch that specific campaign (skip all campaigns call)
      if (campaignName.trim()) {
        const data = await fetchCampaignPerformance({
          mccId,
          customerId,
          startDate,
          endDate,
          campaignName: campaignName.trim(),
        });

        setTotals(data.totals);
        setCampaigns(data.campaigns || []);
        setAllCampaigns(data.campaigns || []); // Use same data for dropdown

        const trend = (data.campaigns || []).map((c: any, idx: number) => ({
          dateLabel: `Day ${idx + 1}`,
          clicks: parseNumber(c.clicks),
          cost: parseNumber(c.cost),
        }));
        setTrendSeries(trend);
      } else {
        // Only fetch all campaigns when no specific campaign is selected
        const allCampaignsData = await fetchCampaignPerformance({
          mccId,
          customerId,
          startDate,
          endDate,
        });
        
        setAllCampaigns(allCampaignsData.campaigns || []);
        setTotals(allCampaignsData.totals);
        setCampaigns(allCampaignsData.campaigns || []);

        const trend = (allCampaignsData.campaigns || []).map((c: any, idx: number) => ({
          dateLabel: `Day ${idx + 1}`,
          clicks: parseNumber(c.clicks),
          cost: parseNumber(c.cost),
        }));
        setTrendSeries(trend);
      }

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
    loadPerformanceInProgressRef.current = false;
    // Reset load key after a delay to allow retries
    setTimeout(() => {
      if (lastLoadKeyRef.current === loadKey) {
        lastLoadKeyRef.current = '';
      }
    }, 1000);
  }
  }, [mounted, account, campaignName, startDate, endDate]);

  const clearDateRange = () => {
    setTempStartDate("");
    setTempEndDate("");
    setDatePickerComplete(false);
  };

  
  useEffect(() => {
    if (!mounted) return;
   
    if (selectedCustomer && selectedSubAccount && areDatesValid(startDate, endDate)) {
      // Debounce to prevent rapid-fire calls when multiple dependencies change
      const timeoutId = setTimeout(() => {
        loadPerformance(false); 
      }, 200);
      
      return () => clearTimeout(timeoutId);
    } else {
      clearData();
      setAvailableCampaigns([]);
    }
  }, [mounted, selectedCustomer, selectedSubAccount, account, campaignName, startDate, endDate, loadPerformance]);

  useEffect(() => {
    setDatePickerComplete(areDatesValid(tempStartDate, tempEndDate));
  }, [tempStartDate, tempEndDate]);


  useEffect(() => {
    if (mounted && areDatesValid(tempStartDate, tempEndDate)) {
      // Reduced delay from 500ms to 100ms for faster response
      const timeoutId = setTimeout(() => {
        setStartDate(tempStartDate);
        setEndDate(tempEndDate);
        setDatePickerComplete(true);
      }, 100);
      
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


  useEffect(() => {
    if (allCampaigns && allCampaigns.length > 0) {
      const uniqueCampaigns = [...new Set(allCampaigns.map((c) => c.name))].filter(Boolean);
      setAvailableCampaigns(uniqueCampaigns);
    } else {
      setAvailableCampaigns([]);
    }
  }, [allCampaigns]);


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

        setCampaignName("");
        console.log("Customer changed, will auto-reload data");
      }
      
      if (e.key === "selectedSubAccount") {
        const newSubAccount = e.newValue || "";
        setSelectedSubAccount(newSubAccount);
        setAccount(newSubAccount);
        setCampaignName("");
        console.log("Sub-account changed, will auto-reload data");
      }
    };

    
    const handleAccountChange = () => {
      console.log("Account changed via custom event");
      const newCustomer = localStorage.getItem("selectedCustomer") || "";
      const newSubAccount = localStorage.getItem("selectedSubAccount") || "";
      setSelectedCustomer(newCustomer);
      setSelectedSubAccount(newSubAccount);
      setAccount(newSubAccount);
      setCampaignName("");
    };

    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("accountChanged", handleAccountChange);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("accountChanged", handleAccountChange);
    };
  }, [mounted]);


  const handleManualRefresh = () => {
    loadPerformance(true); 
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
  
  {sidebarOpen && (
    <div 
      className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
      onClick={() => setSidebarOpen(false)}
    />
  )}

 <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-64' : 'md:ml-16'} ml-0`}>
  
  {!sidebarOpen && (
    <button
      onClick={() => setSidebarOpen(true)}
      className="fixed top-4 left-4 z-30 p-2 bg-blue-600 text-white rounded-md shadow-lg hover:bg-blue-700 transition-colors"
      aria-label="Open sidebar"
    >
      <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
      </svg>
    </button>
  )}
  
  <div className="flex justify-center items-start min-h-screen pt-4 sm:pt-10 px-2 sm:px-4 max-w-full overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-8 w-full">
          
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

        
           <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
  <div className="text-center lg:text-left w-full lg:w-auto">
    <h1 className="text-2xl lg:text-3xl font-semibold text-gray-800">Google Ads Dashboard</h1>
    <p className="text-sm sm:text-base text-gray-600 mt-1">Monitor and manage your campaigns across all accounts</p>
  </div>
</div>

   
            <Card className="shadow-sm border-0 bg-white/70 backdrop-blur-sm relative z-10">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Filter className="w-5 h-5 text-gray-600" />
                  <h3 className="font-semibold text-gray-900">Filters & Controls</h3>
                  <div className="ml-auto text-xs text-gray-500 flex items-center gap-1">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    Auto-reload enabled
                  </div>
                </div>
               <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
  {/* Campaign dropdown */}
  <div className="w-full sm:flex-1 sm:min-w-[220px]">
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
  className={`flex items-center gap-2 border-gray-200 hover:bg-gray-50 text-xs sm:text-sm ${
    !areDatesValid(startDate, endDate) ? 'border-amber-300 bg-amber-50' : ''
  }`}
>
                      <Calendar className="w-4 h-4" />
                      {areDatesValid(startDate, endDate)
                        ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
                        : "⚠️ Select Date Range"}
                    </Button>

                   {showDatePicker && (
  <div className="absolute right-0 sm:right-0 left-0 sm:left-auto top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-[101] w-full sm:min-w-[320px] sm:w-auto">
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6 relative z-0">
              {metrics.map((metric, index) => {
                const IconComponent = metric.icon;
                return (
                  <Card
                    key={index}
                    className="hover:shadow-lg transition-all duration-200 border-0 shadow-sm bg-white/80 backdrop-blur-sm"
                  >
                    <CardContent className="p-4 sm:p-6">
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
              <div className="h-[250px] sm:h-[300px]">
  <ResponsiveContainer width="100%" height="100%">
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

          </div>
        </div>
      </div>

  {isLoading && (
 <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] px-4">
  <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg flex items-center space-x-3 max-w-sm w-full">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      <p className="text-gray-700">Refreshing...</p>
    </div>
  </div>
)}

    </div>
  );
};

export default PerformanceDashboard;
