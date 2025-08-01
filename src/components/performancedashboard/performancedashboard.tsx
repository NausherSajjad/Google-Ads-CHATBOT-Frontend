"use client";
import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RefreshCw, TrendingUp, TrendingDown, Eye, MousePointer, DollarSign, Target, Calendar, Filter } from "lucide-react";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from "recharts";
import Sidebar from "@/components/Sidebar"
const PerformanceDashboard = () => {
  const [dateRange, setDateRange] = useState("");
  const [account, setAccount] = useState("");
  const [campaignType, setCampaignType] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);

  // Sample data for charts
  const performanceData = [
    { name: 'Mon', clicks: 120, impressions: 2400, spend: 850 },
    { name: 'Tue', clicks: 150, impressions: 2800, spend: 920 },
    { name: 'Wed', clicks: 180, impressions: 3200, spend: 1100 },
    { name: 'Thu', clicks: 140, impressions: 2600, spend: 980 },
    { name: 'Fri', clicks: 200, impressions: 3800, spend: 1250 },
    { name: 'Sat', clicks: 160, impressions: 3000, spend: 1050 },
    { name: 'Sun', clicks: 130, impressions: 2400, spend: 890 },
  ];

  const accountData = [
    { name: 'Account A', value: 35, color: '#3b82f6' },
    { name: 'Account B', value: 25, color: '#10b981' },
    { name: 'Account C', value: 20, color: '#f59e0b' },
    { name: 'Account D', value: 15, color: '#ef4444' },
    { name: 'Account E', value: 5, color: '#8b5cf6' },
  ];

  const campaignPerformance = [
    { campaign: 'Real Estate Singapore CBD', clicks: 245, impressions: 4200, ctr: '5.8%', cpc: '$0.65', spend: '$159.25', conversions: 12, status: 'active' },
    { campaign: 'Property Investment SG', clicks: 180, impressions: 3800, ctr: '4.7%', cpc: '$0.72', spend: '$129.60', conversions: 8, status: 'active' },
    { campaign: 'Luxury Condos Singapore', clicks: 120, impressions: 2900, ctr: '4.1%', cpc: '$0.85', spend: '$102.00', conversions: 5, status: 'paused' },
    { campaign: 'HDB Resale Market', clicks: 95, impressions: 2100, ctr: '4.5%', cpc: '$0.58', spend: '$55.10', conversions: 3, status: 'active' },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 2000);
  };

  const metrics = [
    { 
      label: "Total Impressions", 
      value: "24,850", 
      change: "+12.5%", 
      trend: "up", 
      icon: Eye,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    { 
      label: "Total Clicks", 
      value: "1,285", 
      change: "+8.3%", 
      trend: "up", 
      icon: MousePointer,
      color: "text-green-600",
      bgColor: "bg-green-50"
    },
    { 
      label: "Average CTR", 
      value: "5.2%", 
      change: "-2.1%", 
      trend: "down", 
      icon: Target,
      color: "text-orange-600",
      bgColor: "bg-orange-50"
    },
    // { 
    //   label: "Total Spend", 
    //   value: "$2,485", 
    //   change: "+15.7%", 
    //   trend: "up", 
    //   icon: DollarSign,
    //   color: "text-purple-600",
    //   bgColor: "bg-purple-50"
    // },
    { 
      label: "Conversions", 
      value: "128", 
      change: "+22.4%", 
      trend: "up", 
      icon: TrendingUp,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50"
    },
    { 
      label: "Average CPC", 
      value: "$0.68", 
      change: "+5.2%", 
      trend: "up", 
      icon: DollarSign,
      color: "text-red-600",
      bgColor: "bg-red-50"
    },
  ];

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 ">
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
      {/* <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-54' : 'ml-0'}`}> */}
      <div className="flex-1 transition-all duration-300">
  <div className="flex justify-center items-start min-h-screen pt-10 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Google Ads Dashboard</h1>
            <p className="text-gray-600 mt-1">Monitor and manage your campaigns across all accounts</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-500">Last updated: 2 minutes ago</span>
            <Button 
              onClick={handleRefresh} 
              variant="outline" 
              className="flex items-center gap-2 hover:bg-blue-50 border-blue-200"
              disabled={isRefreshing}
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Filters */}
        <Card className="shadow-sm border-0 bg-white/70 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="w-5 h-5 text-gray-600" />
              <h3 className="font-semibold text-gray-900">Filters & Controls</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative">
                <Calendar className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <Input 
                  type="text" 
                  placeholder="Select date range" 
                  value={dateRange} 
                  onChange={(e) => setDateRange(e.target.value)}
                  className="pl-10 border-gray-200 focus:border-blue-400 focus:ring-blue-400"
                />
              </div>
              
              <Select onValueChange={setAccount}>
                <SelectTrigger className="border-gray-200 focus:border-blue-400 focus:ring-blue-400">
                  <SelectValue placeholder="Filter by account" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Accounts</SelectItem>
                  <SelectItem value="account1">Real Estate Pro SG</SelectItem>
                  <SelectItem value="account2">Property Masters</SelectItem>
                  <SelectItem value="account3">Singapore Homes Ltd</SelectItem>
                </SelectContent>
              </Select>

              <Select onValueChange={setCampaignType}>
                <SelectTrigger className="border-gray-200 focus:border-blue-400 focus:ring-blue-400">
                  <SelectValue placeholder="Campaign type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Campaigns</SelectItem>
                  <SelectItem value="search">Search Campaigns</SelectItem>
                  <SelectItem value="display">Display Campaigns</SelectItem>
                  <SelectItem value="shopping">Shopping Campaigns</SelectItem>
                </SelectContent>
              </Select>

              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white">
                Apply Filters
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* KPI Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
          {metrics.map((metric, index) => {
            const IconComponent = metric.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-all duration-200 border-0 shadow-sm bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-lg ${metric.bgColor}`}>
                      <IconComponent className={`w-6 h-6 ${metric.color}`} />
                    </div>
                    <div className="flex items-center gap-1 text-sm">
                      {metric.trend === 'up' ? (
                        <TrendingUp className="w-4 h-4 text-green-500" />
                      ) : (
                        <TrendingDown className="w-4 h-4 text-red-500" />
                      )}
                      <span className={metric.trend === 'up' ? 'text-green-600' : 'text-red-600'}>
                        {metric.change}
                      </span>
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

        {/* Charts Section */}
        <div className=" gap-6">
          {/* Performance Trend Chart */}
          <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-gray-900">Performance Trends (7 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="name" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e5e7eb', 
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }} 
                  />
                  <Line type="monotone" dataKey="clicks" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }} />
                  <Line type="monotone" dataKey="spend" stroke="#10b981" strokeWidth={3} dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Account Distribution */}
          {/* <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg font-semibold text-gray-900">Spend Distribution by Account</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={accountData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}%`}
                    labelLine={false}
                  >
                    {accountData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card> */}
        </div>

        {/* Campaign Performance Table */}
        <Card className="shadow-sm border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-900">Campaign Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left p-4 font-medium text-gray-700">Campaign Name</th>
                    <th className="text-left p-4 font-medium text-gray-700">Clicks</th>
                    <th className="text-left p-4 font-medium text-gray-700">Impressions</th>
                    <th className="text-left p-4 font-medium text-gray-700">CTR</th>
                    <th className="text-left p-4 font-medium text-gray-700">CPC</th>
                    {/* <th className="text-left p-4 font-medium text-gray-700">Spend</th> */}
                    <th className="text-left p-4 font-medium text-gray-700">Conversions</th>
                    {/* <th className="text-left p-4 font-medium text-gray-700">Status</th> */}
                  </tr>
                </thead>
                <tbody>
                  {campaignPerformance.map((campaign, index) => (
                    <tr key={index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                      <td className="p-4 font-medium text-gray-900">{campaign.campaign}</td>
                      <td className="p-4 text-gray-700">{campaign.clicks}</td>
                      <td className="p-4 text-gray-700">{campaign.impressions}</td>
                      <td className="p-4 text-gray-700">{campaign.ctr}</td>
                      <td className="p-4 text-gray-700">{campaign.cpc}</td>
                      {/* <td className="p-4 text-gray-700">{campaign.spend}</td> */}
                      <td className="p-4 text-gray-700">{campaign.conversions}</td>
                      {/* <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          campaign.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {campaign.status}
                        </span>
                      </td> */}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceDashboard;