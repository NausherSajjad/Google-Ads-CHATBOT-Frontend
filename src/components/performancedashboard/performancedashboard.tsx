
"use client";
import React, { useEffect, useMemo, useState } from "react";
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
  // filters/state
  const [account, setAccount] = useState("");
  const [campaignName, setCampaignName] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedSubAccount, setSelectedSubAccount] = useState("");
  const [availableCampaigns, setAvailableCampaigns] = useState<string[]>([]);

  // ✅ default dates visible in picker
  const [startDate, setStartDate] = useState("2025-01-01");
  const [endDate, setEndDate] = useState("2025-01-31");

  const [showDatePicker, setShowDatePicker] = useState(false);

  // live data from API
  const [totals, setTotals] = useState<any>(null);
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [trendSeries, setTrendSeries] = useState<
    Array<{ dateLabel: string; clicks: number; cost: number }>
  >([]);

  // helper to parse numbers like "2.22K"
  const parseNumber = (val: string): number => {
    if (!val) return 0;
    const v = String(val).trim().replace(/[$,%]/g, "");
    const isK = /k$/i.test(v);
    const base = parseFloat(v.replace(/k$/i, ""));
    if (isNaN(base)) return 0;
    return isK ? base * 1000 : base;
  };

  const loadPerformance = async () => {
    try {
      const mccId = localStorage.getItem("selectedCustomer") || "";
      const customerId = account || localStorage.getItem("selectedSubAccount") || "";
      if (!mccId) return;

      const data = await fetchCampaignPerformance({
        mccId,
        customerId,
        startDate,
        endDate,
        campaignName: campaignName.trim() ? campaignName : undefined,
      });

      setTotals(data.totals);
      setCampaigns(data.campaigns || []);

      const trend = data.campaigns.map((c: any, idx: number) => ({
        dateLabel: `Day ${idx + 1}`,
        clicks: parseNumber(c.clicks),
        cost: parseNumber(c.cost),
      }));
      setTrendSeries(trend);
    } catch (err) {
      console.error("Error loading performance:", err);
    }
  };

  useEffect(() => {
    loadPerformance();
  }, [selectedCustomer, selectedSubAccount, account, campaignName, startDate, endDate]);

  // Update available campaigns
  useEffect(() => {
    if (campaigns && campaigns.length > 0) {
      setAvailableCampaigns(campaigns.map((c) => c.name));
    }
  }, [campaigns]);

  useEffect(() => {
    const savedCustomer = localStorage.getItem("selectedCustomer") || "";
    const savedSubAccount = localStorage.getItem("selectedSubAccount") || "";
    setSelectedCustomer(savedCustomer);
    setSelectedSubAccount(savedSubAccount);

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "selectedCustomer") {
        setSelectedCustomer(e.newValue || "");
      }
      if (e.key === "selectedSubAccount") {
        setSelectedSubAccount(e.newValue || "");
        setAccount(e.newValue || "");
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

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

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <Sidebar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        onClose={() => setSidebarOpen(false)}
      />

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-16"}`}>
        <div className="flex justify-center items-start min-h-screen pt-10 px-4 max-w-full overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Google Ads Dashboard</h1>
                <p className="text-gray-600 mt-1">Monitor and manage your campaigns across all accounts</p>
              </div>
            </div>

            {/* Filters */}
            <Card className="shadow-sm border-0 bg-white/70 backdrop-blur-sm relative z-10">
              <CardContent className="p-6">
                <div className="flex items-center gap-2 mb-4">
                  <Filter className="w-5 h-5 text-gray-600" />
                  <h3 className="font-semibold text-gray-900">Filters & Controls</h3>
                </div>
                <div className="flex justify-between items-center gap-4">
                  {/* Campaign dropdown */}
                  <div className="flex-1">
                    <select
                      value={campaignName}
                      onChange={(e) => setCampaignName(e.target.value)}
                      className="w-full max-w-xs px-3 py-2 border border-gray-200 rounded-md focus:border-blue-400 focus:ring-blue-400 focus:ring-2 focus:ring-opacity-20 outline-none bg-white"
                    >
                      <option value="">All Campaigns</option>
                      {availableCampaigns.map((campaign, index) => (
                        <option key={index} value={campaign}>
                          {campaign}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Date range picker */}
                  <div className="relative date-picker-container">
                    <Button
                      variant="outline"
                      onClick={() => setShowDatePicker(!showDatePicker)}
                      className="flex items-center gap-2 border-gray-200 hover:bg-gray-50"
                    >
                      <Calendar className="w-4 h-4" />
                      {startDate && endDate
                        ? `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`
                        : "Select Date Range"}
                    </Button>

                    {showDatePicker && (
                      <div className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-xl p-4 z-[101] min-w-[320px]">
                        <div className="space-y-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Start Date
                            </label>
                            <Input
                              type="date"
                              value={startDate}
                              onChange={(e) => setStartDate(e.target.value)}
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              End Date
                            </label>
                            <Input
                              type="date"
                              value={endDate}
                              min={startDate}
                              onChange={(e) => setEndDate(e.target.value)}
                            />
                          </div>
                          <div className="flex justify-end gap-2 pt-2 border-t">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setStartDate("");
                                setEndDate("");
                              }}
                            >
                              Clear
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                setShowDatePicker(false);
                                loadPerformance();
                              }}
                              className="bg-blue-600 hover:bg-blue-700 text-white"
                            >
                              Apply
                            </Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* KPI Metrics */}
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
                        <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                        <p className="text-sm text-gray-600 mt-1">{metric.label}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Charts */}
            <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Performance Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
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
                    />
                    <Line
                      type="monotone"
                      dataKey="cost"
                      stroke="#10b981"
                      strokeWidth={3}
                      dot={{ fill: "#10b981", strokeWidth: 2, r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;
