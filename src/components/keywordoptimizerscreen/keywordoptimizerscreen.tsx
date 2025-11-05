"use client";
import React, { useState, useEffect, useMemo } from "react";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Sidebar from "@/components/Sidebar";
import { saveKeywordMatrices } from "@/lib/api";
import { useAutomation } from "@/app/AutomationProvider";
import  NegativeKeywords from './negativekeywords'
import { 
  DollarSign, 
  Settings, 
  AlertTriangle, 
  CheckCircle,
  History,
  Bot,
  RefreshCw,
  Zap,
  TrendingUp,
  Search,
  Target,
  Activity,
  Pause,
  Play
} from 'lucide-react';

interface Keyword {
  id: string;
  keyword: string;
  clicks: number;
  spend: number;
  conversions: number;
  cpc: number;
  conversionRate: number;
  status: 'profitable' | 'unprofitable' | 'monitoring' | 'paused';
  aiAction: string;
  lastOptimized: string;
  currentBid: number;
  previousBid?: number;
  campaignId?: string;
}

interface CampaignKeywordItem {
  keyword_id: string | number;
  keyword_text?: string;
  spent_usd?: number;
  clicks?: number;
  conversions?: number;
  old_bid_usd?: number;
  new_bid_usd?: number;
  reason?: string;
}

interface CampaignResult {
  campaign_id: string;
  campaign_name: string;
  paused_keywords: CampaignKeywordItem[];
  bid_increased_keywords: CampaignKeywordItem[];
}

interface OptimizationHistory {
  id: number;
  keyword: string;
  action: string;
  reason: string;
  timestamp: string;
  type: 'bid-increase' | 'bid-decrease' | 'pause-keyword' | 'resume-keyword';
  bidChange?: string;
}

const KeywordOptimizerScreen = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("3 mins ago");
  const [nextOptimization, setNextOptimization] = useState("2 mins");
  
  const [masterOptimization, setMasterOptimization] = useState(true);
  const [optimizationMode, setOptimizationMode] = useState("balanced"); 

  // const [keywords, setKeywords] = useState<Keyword[]>([]);
  // const [campaignResults, setCampaignResults] = useState<CampaignResult[]>([]);
  const [editableKeywordThresholds, setEditableKeywordThresholds] = useState<Record<string, { spend: number; clicks: number }>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const automation = useAutomation();

// Use provider data directly
const keywordData = automation?.keywordData || [];
const campaignResults = automation?.campaignResults || [];
const { pausedCount, increasedCount, totalClicks, totalConversions, totalSpend } = 
  automation?.keywordStats || { pausedCount: 0, increasedCount: 0, totalClicks: 0, totalConversions: 0, totalSpend: 0 };
const isConnected = automation?.keywordConnected || false;

// Map provider data to display format
const keywords: Keyword[] = useMemo(() => 
  keywordData.map((k: any) => ({
    id: String(k.keyword_id),
    keyword: k.keyword_text || k.keyword,
    clicks: k.clicks,
    spend: k.spent_usd,
    conversions: k.conversions,
    cpc: k.clicks > 0 ? Number((k.spent_usd / k.clicks).toFixed(2)) : 0,
    conversionRate: k.clicks > 0 ? Number(((k.conversions / k.clicks) * 100).toFixed(1)) : 0,
    status: k.action === 'Paused' ? 'paused' : (k.action?.toLowerCase().includes('increase') ? 'profitable' : 'monitoring'),
    aiAction: k.action || 'None',
    lastOptimized: new Date().toLocaleString(),
    currentBid: k.bid_usd || 0,
    campaignId: k.campaign_id || k.campaignId,
  }))
, [keywordData]);

  // Only show meaningful rows; keep UI intact
  const isMeaningfulKeyword = (k: any) => {
    const name = k?.keyword_text || k?.keyword;
    const clicks = Number(k?.clicks || 0);
    const spend = Number(k?.spent_usd || 0);
    const conv = Number(k?.conversions || 0);
    return Boolean(name) && (clicks > 0 || spend > 0 || conv > 0);
  };

  // Derived count from provider keywords
  const derivedTotalKeywords = useMemo(() => {
    return keywordData.length;
  }, [keywordData]);

  // Static seed history commented out per request; initialize empty and let SSE populate via provider
  const [optimizationHistory, setOptimizationHistory] = useState<OptimizationHistory[]>([]);

  // Sync provider keyword history to local display history
  useEffect(() => {
    const list = automation?.keywordHistory || [];
    const mapped: OptimizationHistory[] = list.map((h) => ({
      id: h.id,
      keyword: h.keyword,
      action: h.action,
      reason: h.reason,
      timestamp: h.timestamp,
      type: h.type,
      bidChange: h.bidChange,
    }));
    setOptimizationHistory(mapped);
  }, [automation?.keywordHistory]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated("Just now");
      setTimeout(() => setLastUpdated("1 min ago"), 60000);
    }, 180000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => { setMounted(true); }, []);

  // Trigger a one-time API call when both MCC and Customer IDs are selected
  // useEffect(() => {
  //   if (!mounted) return;
  //   const mccId = typeof window !== 'undefined' ? (localStorage.getItem('selectedCustomer') || '') : '';
  //   const customerId = typeof window !== 'undefined' ? (localStorage.getItem('selectedSubAccount') || '') : '';
  //   if (mccId && customerId) {
  //     setInitializing(true);
  //     (async () => {
  //       try {
  //         await fetchKeywordOptimization({ spendThreshold, clickThreshold });
  //       } catch (e) {
  //       } finally {
  //         setInitializing(false);
  //       }
  //     })();
  //   }
  // }, [mounted, spendThreshold, clickThreshold]);

  // Re-trigger on account changes
  // useEffect(() => {
  //   const handler = () => {
  //     const mccId = typeof window !== 'undefined' ? (localStorage.getItem('selectedCustomer') || '') : '';
  //     const customerId = typeof window !== 'undefined' ? (localStorage.getItem('selectedSubAccount') || '') : '';
  //     if (!mccId || !customerId) return;
  //     setInitializing(true);
  //     (async () => {
  //       try {
  //         await fetchKeywordOptimization({ spendThreshold, clickThreshold });
  //       } catch (e) {
  //       } finally {
  //         setInitializing(false);
  //       }
  //     })();
  //   };
  //   window.addEventListener('accountChanged', handler);
  //   return () => window.removeEventListener('accountChanged', handler);
  // }, [spendThreshold, clickThreshold]);

  // Streaming handled globally by AutomationProvider

  // Removed 20s polling in favor of SSE real-time updates

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "profitable":
        return <Badge className="bg-green-100 text-green-700 border-green-200 text-xs"><CheckCircle className="w-3 h-3 mr-1" />Profitable</Badge>;
      case "unprofitable":
        return <Badge className="bg-red-100 text-red-700 border-red-200 text-xs"><AlertTriangle className="w-3 h-3 mr-1" />Unprofitable</Badge>;
      case "monitoring":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-xs"><Activity className="w-3 h-3 mr-1" />Monitoring</Badge>;
      case "paused":
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200 text-xs"><Pause className="w-3 h-3 mr-1" />Paused</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200 text-xs">Unknown</Badge>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "profitable": return "border-l-green-500 bg-green-50";
      case "unprofitable": return "border-l-red-500 bg-red-50";
      case "monitoring": return "border-l-yellow-500 bg-yellow-50";
      case "paused": return "border-l-gray-500 bg-gray-50";
      default: return "border-l-gray-300 bg-white";
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'bid-increase':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'bid-decrease':
        return <TrendingUp className="w-4 h-4 text-yellow-500 rotate-180" />;
      case 'pause-keyword':
        return <Pause className="w-4 h-4 text-red-500" />;
      case 'resume-keyword':
        return <Play className="w-4 h-4 text-green-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const handleEmergencyPause = () => {
    console.log("API: Emergency pause all keyword optimizations");
  };

  const handleResumeKeyword = (keywordId: string) => {
    console.log(`API: Resume keyword optimization for ${keywordId}`);
  };

  const [perKeywordThresholds, setPerKeywordThresholds] = useState<Record<string, { spend?: number; clicks?: number }>>({});
  const [keywordSaveStatus, setKeywordSaveStatus] = useState<Record<string, 'saving' | 'saved' | 'error'>>({});
  const handleSetKeywordThresholds = async (kw: Keyword) => {
    try {
      const values = perKeywordThresholds[kw.id] || {};
      if (!kw.campaignId) {
        console.warn('Missing campaign_id for keyword', kw.id);
        return;
      }
      setKeywordSaveStatus(prev => ({ ...prev, [kw.id]: 'saving' }));
      await saveKeywordMatrices({
        campaign_id: kw.campaignId,
        spend_threshold: typeof values.spend === 'number' ? values.spend : undefined,
        click_threshold: typeof values.clicks === 'number' ? values.clicks : undefined,
      });
      setKeywordSaveStatus(prev => ({ ...prev, [kw.id]: 'saved' }));
      setTimeout(() => {
        setKeywordSaveStatus(prev => {
          const next = { ...prev };
          delete next[kw.id];
          return next;
        });
      }, 1500);
    } catch (e) {
      console.warn('Failed to save keyword matrices', e);
      setKeywordSaveStatus(prev => ({ ...prev, [kw.id]: 'error' }));
      setTimeout(() => {
        setKeywordSaveStatus(prev => {
          const next = { ...prev };
          delete next[kw.id];
          return next;
        });
      }, 2000);
    }
  };

  return (
    <>
    <div className="flex min-h-screen bg-gray-50">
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

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'} ml-0`}>

{!sidebarOpen && (
  <button
    onClick={() => setSidebarOpen(true)}
    className="lg:hidden fixed top-4 left-2 z-40 p-2 bg-blue-600 text-white rounded-md shadow-lg hover:bg-blue-700 transition-colors"
    aria-label="Open sidebar"
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  </button>
)}

      {/* <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'}`}> */}
        <div className="p-4 lg:p-6 space-y-6">
       
         <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
  <div className="text-center lg:text-left w-full lg:w-auto">
    <h1 className="text-2xl lg:text-3xl font-semibold text-gray-800">Keyword Optimizer</h1>
              <p className="text-gray-600 mt-1 text-sm lg:text-base">AI monitoring {keywords.length} keywords across campaigns</p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 lg:gap-4">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-green-600" />
                <span className="text-xs lg:text-sm text-gray-600">Last optimization: {lastUpdated}</span>
              </div>
              <div className="flex items-center gap-2">
                {masterOptimization ? (
                  <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
                    <Zap className="w-3 h-3 mr-1" />
                    AI Active
                  </Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    AI Disabled
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Simple threshold controls (no layout change to main cards) */}
          {/* <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Spend Threshold</p>
                    <input
                      type="number"
                      className="mt-1 w-24 px-2 py-1 border border-gray-200 rounded text-sm"
                      value={spendThreshold}
                      onChange={(e) => setSpendThreshold(parseInt(e.target.value || '0'))}
                      min={0}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Click Threshold</p>
                    <input
                      type="number"
                      className="mt-1 w-24 px-2 py-1 border border-gray-200 rounded text-sm"
                      value={clickThreshold}
                      onChange={(e) => setClickThreshold(parseInt(e.target.value || '0'))}
                      min={0}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div> */}

          {/* <Card className="shadow-sm bg-white border-gray-100">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-gray-800 text-lg">
                <Settings className="w-5 h-5" />
                Optimization Controls
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
                <div className="space-y-2">
                  <Label className="text-gray-800 text-sm">AI Optimization</Label>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={masterOptimization}
                      onCheckedChange={setMasterOptimization}
                    />
                    <span className="text-sm text-gray-600">
                      {masterOptimization ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-800 text-sm">Optimization Mode</Label>
                  <select 
                    value={optimizationMode}
                    onChange={(e) => setOptimizationMode(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md bg-white"
                  >
                    <option value="conservative">Conservative</option>
                    <option value="balanced">Balanced</option>
                    <option value="aggressive">Aggressive</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-800 text-sm">Next Check</Label>
                  <div className="text-sm text-gray-600 py-2">In {nextOptimization}</div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-800 text-sm">Emergency Control</Label>
                  <Button 
                    variant="destructive" 
                    size="sm"
                    onClick={handleEmergencyPause}
                    className="w-full"
                  >
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Pause All
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card> */}

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Total Keywords</p>
                    <p className="text-xl lg:text-2xl font-semibold text-gray-800">{derivedTotalKeywords || keywords.length}</p>
                  </div>
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Search className="w-4 h-4 lg:w-6 lg:h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Paused Keywords</p>
                    <p className="text-xl lg:text-2xl font-semibold text-yellow-600">{pausedCount}</p>
                  </div>
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Target className="w-4 h-4 lg:w-6 lg:h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Bid Increased</p>
                    <p className="text-xl lg:text-2xl font-semibold text-green-600">{increasedCount}</p>
                  </div>
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Activity className="w-4 h-4 lg:w-6 lg:h-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Totals</p>
                    <p className="text-xs text-gray-700">Clicks: <span className="font-semibold">{totalClicks}</span></p>
                    <p className="text-xs text-gray-700">Conversions: <span className="font-semibold">{totalConversions}</span></p>
                    <p className="text-xs text-gray-700">Spend: <span className="font-semibold">${totalSpend}</span></p>
                 
                  </div>

                  
                  <div className="p-2 bg-red-100 rounded-lg">
                    <AlertTriangle className="w-4 h-4 lg:w-6 lg:h-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card> */}

            <Card className="bg-white border-gray-100">
  <CardContent className="p-4">
    <div className="flex items-center justify-between">
      <div className="flex-1">
        <p className="text-xs lg:text-sm text-gray-600 mb-2">Totals</p>
        <p className="text-xs text-gray-700">Clicks: <span className="font-semibold">{totalClicks}</span></p>
        <p className="text-xs text-gray-700">Conversions: <span className="font-semibold">{totalConversions}</span></p>
        <p className="text-xs text-gray-700">Spend: <span className="font-semibold">${totalSpend}</span></p>
        
        {/* <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs text-gray-600">Spend Threshold</label>
              <input 
                type="number" 
                className="w-full mt-1 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-red-500"
                placeholder="0"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600">Click Threshold</label>
              <input 
                type="number" 
                className="w-full mt-1 px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-red-500"
                placeholder="0"
              />
            </div>
          </div>
          <button className="mt-2 w-full px-3 py-1.5 bg-red-600 text-white text-xs rounded hover:bg-red-700 transition-colors">
            Set Thresholds
          </button>
        </div> */}
      </div>
      <div className="p-2 bg-red-100 rounded-lg ml-4">
        <AlertTriangle className="w-4 h-4 lg:w-6 lg:h-6 text-red-600" />
      </div>
    </div>
  </CardContent>
</Card>
          </div>

          {/* Main Content */}
          <Card className="shadow-sm bg-white border-gray-100">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-gray-800 text-lg">
                <Bot className="w-5 h-5" />
                AI Optimization Dashboard
              </CardTitle>
            </CardHeader>
            <CardContent>
             <Tabs defaultValue="keywords" className="w-full">

                <TabsList className="grid w-full grid-cols-3 mb-6">
  <TabsTrigger value="keywords" className="text-xs lg:text-sm">Keyword Performance</TabsTrigger>
  <TabsTrigger value="history" className="text-xs lg:text-sm">Optimization History</TabsTrigger>
  <TabsTrigger value="negative" className="text-xs lg:text-sm">Negative Keywords</TabsTrigger>
</TabsList>
                
                {/* Keywords Tab */}
                <TabsContent value="keywords" className="space-y-4">
                  {isLoading && keywords.length === 0 && campaignResults.length === 0 && (
                    <div className="text-center text-sm text-gray-500">Loading keyword optimization...</div>
                  )}
                  {errorMessage && (
                    <div className="text-center text-sm text-red-600">{errorMessage}</div>
                  )}
                  {keywords.map((keyword) => (
                    <div key={keyword.id} className={`border-l-4 rounded-lg p-4 ${getStatusColor(keyword.status)}`}>
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                            <h3 className="font-medium text-gray-800 text-sm lg:text-base">"{keyword.keyword}"</h3>
                            {getStatusBadge(keyword.status)}
                          </div>
                          
                          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3 text-xs lg:text-sm">
                            <div>
                              <span className="text-gray-500">Clicks:</span>
                              <div className="font-medium">{keyword.clicks}</div>
                            </div>
                            <div>
                              <span className="text-gray-500">Spend:</span>
                              <div className="font-medium">${keyword.spend}</div>
                            </div>
                            <div>
                              <span className="text-gray-500">Conversions:</span>
                              <div className="font-medium">{keyword.conversions}</div>
                            </div>
                            <div>
                              <span className="text-gray-500">Conv. Rate:</span>
                              <div className="font-medium">{keyword.conversionRate}%</div>
                            </div>
                            <div>
                              <span className="text-gray-500">Current Bid:</span>
                              <div className="font-medium">
                                ${keyword.currentBid.toFixed(2)}
                                {keyword.previousBid && keyword.previousBid !== keyword.currentBid && (
                                  <span className="text-xs text-gray-400 ml-1">
                                    (was ${keyword.previousBid.toFixed(2)})
                                  </span>
                                )}
                              </div>
                            </div>
                          <div className="col-span-2 lg:col-span-2">
                            <div className="grid grid-cols-3 gap-2 items-end">
                              <div>
                                <span className="text-gray-500">Spend Thresh</span>
                                <input
                                  type="number"
                                  className="w-full mt-1 px-2 py-1 border border-gray-200 rounded text-xs"
                                  value={perKeywordThresholds[keyword.id]?.spend ?? ''}
                                  onChange={(e) => {
                                    const v = e.target.value === '' ? undefined : Number(e.target.value);
                                    setPerKeywordThresholds(prev => ({
                                      ...prev,
                                      [keyword.id]: { ...(prev[keyword.id]||{}), spend: Number.isNaN(Number(v)) ? undefined : Number(v) }
                                    }));
                                  }}
                                  min={0}
                                />
                              </div>
                              <div>
                                <span className="text-gray-500">Click Thresh</span>
                                <input
                                  type="number"
                                  className="w-full mt-1 px-2 py-1 border border-gray-200 rounded text-xs"
                                  value={perKeywordThresholds[keyword.id]?.clicks ?? ''}
                                  onChange={(e) => {
                                    const v = e.target.value === '' ? undefined : Number(e.target.value);
                                    setPerKeywordThresholds(prev => ({
                                      ...prev,
                                      [keyword.id]: { ...(prev[keyword.id]||{}), clicks: Number.isNaN(Number(v)) ? undefined : Number(v) }
                                    }));
                                  }}
                                  min={0}
                                />
                              </div>
                            <div className="flex">
                                <button
                                  className="mt-1 w-full px-3 py-1.5 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors disabled:opacity-50"
                                  onClick={() => handleSetKeywordThresholds(keyword)}
                                  disabled={!keyword.campaignId || keywordSaveStatus[keyword.id] === 'saving'}
                                >
                                  {keywordSaveStatus[keyword.id] === 'saving'
                                    ? 'Saving...'
                                    : keywordSaveStatus[keyword.id] === 'saved'
                                      ? 'Saved'
                                      : keywordSaveStatus[keyword.id] === 'error'
                                        ? 'Retry'
                                        : 'Set'}
                                </button>
                              </div>
                            </div>
                          </div>
                            {/* Per-keyword thresholds (UI-only) commented out per request
                            <div className="space-y-1">
                              <span className="text-gray-500">Thresholds:</span>
                              <div className="flex items-center gap-2">
                                <span className="text-gray-500">Spend</span>
                                <input
                                  type="number"
                                  className="w-16 px-2 py-1 border border-gray-200 rounded text-xs"
                                  value={(editableKeywordThresholds[keyword.id]?.spend ?? spendThreshold) as number}
                                  onChange={(e) => {
                                    const next = Number(e.target.value || 0);
                                    setEditableKeywordThresholds(prev => ({
                                      ...prev,
                                      [keyword.id]: { spend: Number.isNaN(next) ? 0 : next, clicks: prev[keyword.id]?.clicks ?? clickThreshold }
                                    }));
                                  }}
                                  min={0}
                                />
                                <span className="text-gray-500">Clicks</span>
                                <input
                                  type="number"
                                  className="w-16 px-2 py-1 border border-gray-200 rounded text-xs"
                                  value={(editableKeywordThresholds[keyword.id]?.clicks ?? clickThreshold) as number}
                                  onChange={(e) => {
                                    const next = Number(e.target.value || 0);
                                    setEditableKeywordThresholds(prev => ({
                                      ...prev,
                                      [keyword.id]: { clicks: Number.isNaN(next) ? 0 : next, spend: prev[keyword.id]?.spend ?? spendThreshold }
                                    }));
                                  }}
                                  min={0}
                                />
                              </div>
                            </div>
                            */}
                          </div>
                        </div>

                      
                      </div>
                    </div>
                  ))}

                  {/* Campaign-level results (paused/increased) */}
                  {campaignResults.length > 0 && (
                    <div className="space-y-4">
                      {campaignResults.map((c) => (
                        <div key={c.campaign_id} className="border rounded-lg p-4 bg-white">
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-medium text-gray-800 text-sm lg:text-base">{c.campaign_name}</h3>
                            <span className="text-xs text-gray-500">Campaign ID: {c.campaign_id}</span>
                          </div>
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            <div>
                              <p className="text-xs font-semibold text-gray-700 mb-2">Paused Keywords</p>
                              {c.paused_keywords && c.paused_keywords.length > 0 ? (
                                <ul className="space-y-2">
                                  {c.paused_keywords.map((k) => (
                                    <li key={String(k.keyword_id)} className="text-xs text-gray-700 flex justify-between">
                                      <span className="truncate mr-2">{k.keyword_text}</span>
                                      <span className="text-gray-500">${k.spent_usd ?? 0} · {k.clicks ?? 0} clicks · {k.conversions ?? 0} conv</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-xs text-gray-500">None</p>
                              )}
                            </div>
                            <div>
                              <p className="text-xs font-semibold text-gray-700 mb-2">Bid Increased</p>
                              {c.bid_increased_keywords && c.bid_increased_keywords.length > 0 ? (
                                <ul className="space-y-2">
                                  {c.bid_increased_keywords.map((k) => (
                                    <li key={String(k.keyword_id)} className="text-xs text-gray-700 flex justify-between">
                                      <span className="truncate mr-2">{k.keyword_text}</span>
                                      <span className="text-gray-500">{k.old_bid_usd ? `$${k.old_bid_usd} → ` : ''}{k.new_bid_usd ? `$${k.new_bid_usd}` : ''}{k.conversions !== undefined ? ` · ${k.conversions} conv` : ''}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <p className="text-xs text-gray-500">None</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </TabsContent>

                {/* History Tab */}
                <TabsContent value="history" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <h3 className="font-medium text-gray-800">Recent AI Actions</h3>
                      {/* <Button variant="outline" size="sm">
                        <History className="w-3 h-3 mr-1" />
                        Export Log
                      </Button> */}
                    </div>
                    
                    {optimizationHistory.map((action, idx) => (
                      <div key={`${action.id}-${idx}`} className="border border-gray-100 rounded-lg p-3 lg:p-4">
                        <div className="flex items-start gap-3">
                          <div className="mt-1">
                            {getActionIcon(action.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
                              <div>
                                <p className="font-medium text-sm text-gray-800">"{action.keyword}"</p>
                                <p className="text-xs text-gray-600">{action.action}: {action.reason}</p>
                                {action.bidChange && (
                                  <p className="text-xs text-blue-600 font-medium">{action.bidChange}</p>
                                )}
                                <p className="text-xs text-gray-500 mt-1">{action.timestamp}</p>
                              </div>
                              <Badge 
                                variant={action.type === 'pause-keyword' ? 'destructive' : 'default'}
                                className="self-start lg:self-auto text-xs"
                              >
                                {action.action}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    {optimizationHistory.length === 0 && (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <History className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-gray-800 font-medium mb-2">No History Yet</h3>
                        <p className="text-gray-600 text-sm">Optimization actions will appear here.</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                {/* Negative Keywords Tab */}
<TabsContent value="negative" className="space-y-4">
  <NegativeKeywords />
</TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    {isLoading && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] px-4">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg flex items-center space-x-3 max-w-sm w-full">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <p className="text-gray-700">Loading keyword optimization...</p>
        </div>
      </div>
    )}
    </>
  );
};

export default KeywordOptimizerScreen;




