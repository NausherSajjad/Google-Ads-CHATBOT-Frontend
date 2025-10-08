"use client";
import React, { useState, useEffect } from "react";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Sidebar from "@/components/Sidebar";
import { fetchKeywordOptimization, openKeywordOptimizationStream } from "@/lib/api";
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
  const [lastUpdated, setLastUpdated] = useState("3 mins ago");
  const [nextOptimization, setNextOptimization] = useState("2 mins");
  
  const [masterOptimization, setMasterOptimization] = useState(true);
  const [optimizationMode, setOptimizationMode] = useState("balanced"); 

  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [campaignResults, setCampaignResults] = useState<CampaignResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [spendThreshold, setSpendThreshold] = useState(10);
  const [clickThreshold, setClickThreshold] = useState(50);
  const [editableKeywordThresholds, setEditableKeywordThresholds] = useState<Record<string, { spend: number; clicks: number }>>({});
  const [pausedCount, setPausedCount] = useState(0);
  const [increasedCount, setIncreasedCount] = useState(0);
  const [totalClicks, setTotalClicks] = useState(0);
  const [totalConversions, setTotalConversions] = useState(0);
  const [totalSpend, setTotalSpend] = useState(0);
  const [derivedTotalKeywords, setDerivedTotalKeywords] = useState(0);

  // Only show meaningful rows; keep UI intact
  const isMeaningfulKeyword = (k: any) => {
    const name = k?.keyword_text || k?.keyword;
    const clicks = Number(k?.clicks || 0);
    const spend = Number(k?.spent_usd || 0);
    const conv = Number(k?.conversions || 0);
    return Boolean(name) && (clicks > 0 || spend > 0 || conv > 0);
  };

  const updateSummaryFromSources = (sources: {
    checked?: any[];
    campaigns?: any[];
  }) => {
    const uniqueIds = new Set<string>();
    let paused = 0;
    let increased = 0;
    let clicks = 0;
    let conv = 0;
    let spend = 0;

    const checked = Array.isArray(sources.checked) ? sources.checked : [];
    const checkedFiltered = checked.filter(isMeaningfulKeyword);
    checkedFiltered.forEach((k: any) => {
      uniqueIds.add(String(k.keyword_id));
      clicks += Number(k.clicks || 0);
      conv += Number(k.conversions || 0);
      spend += Number(k.spent_usd || 0);
      if (String(k.action).toLowerCase() === 'paused') paused += 1;
      if (String(k.action || '').toLowerCase().includes('increase')) increased += 1;
    });

    const campaigns = Array.isArray(sources.campaigns) ? sources.campaigns : [];
    campaigns.forEach((c: any) => {
      const pausedArr = Array.isArray(c?.paused_keywords) ? c.paused_keywords.filter(isMeaningfulKeyword) : [];
      const incArr = Array.isArray(c?.bid_increased_keywords) ? c.bid_increased_keywords : [];
      paused += pausedArr.length;
      increased += incArr.length;
      pausedArr.forEach((k: any) => uniqueIds.add(String(k.keyword_id)));
      incArr.forEach((k: any) => uniqueIds.add(String(k.keyword_id)));
    });

    setPausedCount(paused);
    setIncreasedCount(increased);
    setTotalClicks(clicks);
    setTotalConversions(conv);
    setTotalSpend(Number(spend.toFixed(2)));
    // total keywords = unique keyword ids seen
    // If none, fall back to keywords state length to avoid flicker
    if (uniqueIds.size > 0) {
      setDerivedTotalKeywords(uniqueIds.size);
    } else {
      setDerivedTotalKeywords(0);
    }
  };

  // Persist keyword optimization data across navigation (TTL cache)
  const CACHE_KEY = 'keywordOpt_cache_v1';
  const TTL_MS = 5 * 60 * 1000; // 5 minutes

  const [optimizationHistory, setOptimizationHistory] = useState<OptimizationHistory[]>([
    {
      id: 1,
      keyword: "luxury condos singapore",
      action: "Bid increased",
      reason: "High conversion rate (4.9%), profitable keyword",
      timestamp: "Sep 18, 2025 at 2:15 PM",
      type: "bid-increase",
      bidChange: "+15% ($0.74 → $0.85)"
    },
    {
      id: 2,
      keyword: "cheap apartments",
      action: "Auto-paused",
      reason: "Low conversion rate (0.6%), wasting budget",
      timestamp: "Sep 18, 2025 at 1:30 PM",
      type: "pause-keyword"
    },
    {
      id: 3,
      keyword: "orchard road properties",
      action: "Bid increased",
      reason: "Excellent performance (5.8% conversion rate)",
      timestamp: "Sep 18, 2025 at 12:45 PM",
      type: "bid-increase",
      bidChange: "+20% ($0.76 → $0.91)"
    },
    {
      id: 4,
      keyword: "tampines hdb for sale",
      action: "Bid decreased",
      reason: "No conversions in 7 days, high CPC",
      timestamp: "Sep 18, 2025 at 12:15 PM",
      type: "bid-decrease",
      bidChange: "-30% ($0.68 → $0.48)"
    }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated("Just now");
      setTimeout(() => setLastUpdated("1 min ago"), 60000);
    }, 180000);

    return () => clearInterval(interval);
  }, []);

  // Hydrate from cache on mount so UI doesn't blank on navigation
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return;
      const parsed = JSON.parse(cached);
      if (!parsed || !parsed.ts || Date.now() - parsed.ts > TTL_MS) return;
      if (Array.isArray(parsed.keywords)) setKeywords(parsed.keywords);
      if (Array.isArray(parsed.campaignResults)) setCampaignResults(parsed.campaignResults);
      if (typeof parsed.pausedCount === 'number') setPausedCount(parsed.pausedCount);
      if (typeof parsed.increasedCount === 'number') setIncreasedCount(parsed.increasedCount);
      if (typeof parsed.totalClicks === 'number') setTotalClicks(parsed.totalClicks);
      if (typeof parsed.totalConversions === 'number') setTotalConversions(parsed.totalConversions);
      if (typeof parsed.totalSpend === 'number') setTotalSpend(parsed.totalSpend);
    } catch {}
  }, []);

  // Open SSE first; do a one-time snapshot fetch with timeout so we don't block SSE
  useEffect(() => {
    let isCancelled = false;
    let cleanup: (() => void) | null = null;
    const run = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // SSE first
        try {
          const mccId = typeof window !== 'undefined' ? (localStorage.getItem('selectedCustomer') || '') : '';
          const custId = typeof window !== 'undefined' ? (localStorage.getItem('selectedSubAccount') || '') : '';
          if (mccId) {
            cleanup = openKeywordOptimizationStream({
              mccId,
              customerId: custId || undefined,
              spendThreshold,
              onMessage: (payload) => {
                if (Array.isArray(payload.campaigns)) {
                  const filteredCampaigns = (payload.campaigns as any[])
                    .filter((c: any) => Boolean(c?.campaign_name) && (((c?.paused_keywords || []).length + (c?.bid_increased_keywords || []).length) > 0))
                    .map((c: any) => ({
                      ...c,
                      paused_keywords: (c.paused_keywords || []).filter(isMeaningfulKeyword),
                      bid_increased_keywords: (c.bid_increased_keywords || []).filter((k: any) => (k?.keyword_text || k?.keyword))
                    }));
                  setCampaignResults(filteredCampaigns as any);
                  // Update cards even if there are no checked_keywords in this event
                  updateSummaryFromSources({ checked: [], campaigns: filteredCampaigns });
                }
                if (Array.isArray(payload.checked_keywords)) {
                  const filtered = payload.checked_keywords.filter(isMeaningfulKeyword);
                  const mappedLive: Keyword[] = filtered.map((k: any) => ({
          id: String(k.keyword_id),
                    keyword: k.keyword_text || k.keyword,
          clicks: k.clicks,
          spend: k.spent_usd,
          conversions: k.conversions,
          cpc: k.clicks > 0 ? Number((k.spent_usd / k.clicks).toFixed(2)) : 0,
          conversionRate: k.clicks > 0 ? Number(((k.conversions / k.clicks) * 100).toFixed(1)) : 0,
          status: k.action === 'Paused' ? 'paused' : (k.action?.toLowerCase().includes('increase') ? 'profitable' : (k.action === 'None' ? 'monitoring' : 'monitoring')),
          aiAction: k.action || 'None',
          lastOptimized: new Date().toLocaleString(),
          currentBid: k.bid_usd || 0,
                  }));
                  setKeywords(mappedLive);
                  // push history from stream
                  try {
                    const keywordHistory: OptimizationHistory[] = [];
                    filtered.forEach((k: any, idx: number) => {
                      if (!k?.reason) return;
                      keywordHistory.push({
                        id: Date.now() + 9500 + idx,
                        keyword: String((k.keyword_text || k.keyword) ?? k.keyword_id),
                        action: k.action || 'Evaluated',
                        reason: k.campaign_name ? `${k.reason} · ${k.campaign_name}` : k.reason,
                timestamp: new Date().toLocaleString(),
                        type: (k.action && String(k.action).toLowerCase().includes('increase')) ? 'bid-increase' : (k.action === 'Paused' ? 'pause-keyword' : 'resume-keyword'),
                        bidChange: (k.old_bid_usd !== undefined && k.new_bid_usd !== undefined) ? `$${k.old_bid_usd} → $${k.new_bid_usd}` : undefined,
              });
            });
                    if (keywordHistory.length > 0) {
            setOptimizationHistory((prev) => {
                        const combined = [...keywordHistory, ...prev];
              return combined.slice(0, 100);
            });
          }
                  } catch {}
                  const clicksSumL = filtered.reduce((sum: number, k: any) => sum + (k.clicks || 0), 0);
                  const convSumL = filtered.reduce((sum: number, k: any) => sum + (k.conversions || 0), 0);
                  const spendSumL = filtered.reduce((sum: number, k: any) => sum + (k.spent_usd || 0), 0);
                  setTotalClicks(clicksSumL);
                  setTotalConversions(convSumL);
                  setTotalSpend(Number(spendSumL.toFixed(2)));
                  updateSummaryFromSources({ checked: filtered, campaigns: (payload.campaigns as any[]) || [] });
                  setIsLoading(false);
                }
                setLastUpdated('Just now');
              },
              onError: (err) => {
                console.warn('Keyword Optimization SSE error', err);
              }
            });
          }
        } catch {}

        // Snapshot fetch with timeout; if endpoint is SSE, it may hang. We abort after 10s.
        const t0 = setTimeout(() => { /* timeout marker */ }, 0);
        try {
          const data = await Promise.race([
            fetchKeywordOptimization({ spendThreshold, clickThreshold }),
            new Promise((resolve) => setTimeout(() => resolve({}), 10000)),
          ]) as any;
          if (isCancelled) return;
          if (data && (data.checked_keywords || data.campaigns)) {
            console.log('Keyword Optimization API response:', data);
            const mapped: Keyword[] = Array.isArray(data.checked_keywords) ? data.checked_keywords.filter(isMeaningfulKeyword).map((k: any) => ({
                    id: String(k.keyword_id),
              keyword: k.keyword_text || k.keyword,
                    clicks: k.clicks,
                    spend: k.spent_usd,
                    conversions: k.conversions,
                    cpc: k.clicks > 0 ? Number((k.spent_usd / k.clicks).toFixed(2)) : 0,
                    conversionRate: k.clicks > 0 ? Number(((k.conversions / k.clicks) * 100).toFixed(1)) : 0,
                    status: k.action === 'Paused' ? 'paused' : (k.action?.toLowerCase().includes('increase') ? 'profitable' : (k.action === 'None' ? 'monitoring' : 'monitoring')),
                    aiAction: k.action || 'None',
                    lastOptimized: new Date().toLocaleString(),
                    currentBid: k.bid_usd || 0,
            })) : [];
            setKeywords(mapped);
            if (Array.isArray(data.campaigns)) {
              const filteredCampaigns = (data.campaigns as any[])
                .filter((c: any) => Boolean(c?.campaign_name) && (((c?.paused_keywords || []).length + (c?.bid_increased_keywords || []).length) > 0))
                .map((c: any) => ({
                  ...c,
                  paused_keywords: (c.paused_keywords || []).filter(isMeaningfulKeyword),
                  bid_increased_keywords: (c.bid_increased_keywords || []).filter((k: any) => (k?.keyword_text || k?.keyword))
                }));
              setCampaignResults(filteredCampaigns as any);
            }
            updateSummaryFromSources({ checked: (data.checked_keywords || []), campaigns: (data.campaigns || []) });
            setIsLoading(false);
          }
        } catch {}
        clearTimeout(t0);
      } catch (e: any) {
        if (isCancelled) return;
        setError(e?.message || 'Failed to load keyword optimization');
      }
    };
    run();
    return () => { isCancelled = true; try { cleanup?.(); } catch {} };
  }, [spendThreshold, clickThreshold]);

  // Auto-refresh every 20s to simulate live updates (until SSE endpoint is available)
  useEffect(() => {
    const interval = setInterval(() => {
      // trigger by changing a noop state or re-running fetch
      (async () => {
        try {
          const data = await fetchKeywordOptimization({ spendThreshold, clickThreshold });
          console.log('Keyword Optimization API refresh response:', data);
          const mapped: Keyword[] = Array.isArray((data as any).checked_keywords) ? (data as any).checked_keywords.map((k: any) => ({
            id: String(k.keyword_id),
            keyword: k.keyword_text || k.keyword,
            clicks: k.clicks,
            spend: k.spent_usd,
            conversions: k.conversions,
            cpc: k.clicks > 0 ? Number((k.spent_usd / k.clicks).toFixed(2)) : 0,
            conversionRate: k.clicks > 0 ? Number(((k.conversions / k.clicks) * 100).toFixed(1)) : 0,
            status: k.action === 'Paused' ? 'paused' : (k.action?.toLowerCase().includes('increase') ? 'profitable' : (k.action === 'None' ? 'monitoring' : 'monitoring')),
            aiAction: k.action || 'None',
            lastOptimized: new Date().toLocaleString(),
            currentBid: k.bid_usd || 0,
          })) : [];
          setKeywords(mapped);
          if (Array.isArray((data as any).campaigns)) {
            const filteredCampaigns = ((data as any).campaigns as any[])
              .filter((c: any) => Boolean(c?.campaign_name) && (((c?.paused_keywords || []).length + (c?.bid_increased_keywords || []).length) > 0))
              .map((c: any) => ({
                ...c,
                paused_keywords: (c.paused_keywords || []).filter(isMeaningfulKeyword),
                bid_increased_keywords: (c.bid_increased_keywords || []).filter((k: any) => (k?.keyword_text || k?.keyword))
              }));
            setCampaignResults(filteredCampaigns as CampaignResult[]);
            const newItems: OptimizationHistory[] = [];
            (filteredCampaigns as CampaignResult[]).forEach((c) => {
              (c.paused_keywords || []).forEach((k, idx) => {
                newItems.push({
                  id: Date.now() + idx,
                  keyword: String(k.keyword_text || k.keyword_id),
                  action: "Paused keyword",
                  reason: k.reason || "Paused by optimization",
                  timestamp: new Date().toLocaleString(),
                  type: "pause-keyword",
                });
              });
              (c.bid_increased_keywords || []).forEach((k, idx) => {
                const oldBid = k.old_bid_usd !== undefined ? `$${k.old_bid_usd}` : undefined;
                const newBid = k.new_bid_usd !== undefined ? `$${k.new_bid_usd}` : undefined;
                newItems.push({
                  id: Date.now() + 1000 + idx,
                  keyword: String(k.keyword_text || k.keyword_id),
                  action: "Bid increased",
                  reason: k.reason || "Bid increased by optimization",
                  timestamp: new Date().toLocaleString(),
                  type: "bid-increase",
                  bidChange: oldBid && newBid ? `${oldBid} → ${newBid}` : undefined,
                });
              });
            });
            if (newItems.length > 0) {
              setOptimizationHistory((prev) => {
                const combined = [...newItems, ...prev];
                return combined.slice(0, 100);
              });
            }
            // Drive cards from refreshed data
            updateSummaryFromSources({ checked: (data as any).checked_keywords || [], campaigns: filteredCampaigns });
          } else {
            setCampaignResults([]);
          }

          // Also push history from checked_keywords where reasons/campaign names are present
          try {
            if (Array.isArray((data as any).checked_keywords)) {
              const keywordHistory: OptimizationHistory[] = [];
              (data as any).checked_keywords.forEach((k: any, idx: number) => {
                if (!k?.reason) return;
                keywordHistory.push({
                  id: Date.now() + 7000 + idx,
                  keyword: String((k.keyword_text || k.keyword) ?? k.keyword_id),
                  action: k.action || 'Evaluated',
                  reason: k.campaign_name ? `${k.reason} · ${k.campaign_name}` : k.reason,
                  timestamp: new Date().toLocaleString(),
                  type: (k.action && String(k.action).toLowerCase().includes('increase')) ? 'bid-increase' : (k.action === 'Paused' ? 'pause-keyword' : 'resume-keyword'),
                  bidChange: (k.old_bid_usd !== undefined && k.new_bid_usd !== undefined) ? `$${k.old_bid_usd} → $${k.new_bid_usd}` : undefined,
                });
              });
              if (keywordHistory.length > 0) {
                setOptimizationHistory((prev) => {
                  const combined = [...keywordHistory, ...prev];
                  return combined.slice(0, 100);
                });
              }
            }
          } catch {}
          const pausedCt = Array.isArray((data as any).paused_keywords) ? (data as any).paused_keywords.length : 0;
          const increasedCt = Array.isArray((data as any).bid_increased_keywords) ? (data as any).bid_increased_keywords.length : 0;
          setPausedCount(pausedCt);
          setIncreasedCount(increasedCt);
          const clicksSum = Array.isArray((data as any).checked_keywords) ? (data as any).checked_keywords.reduce((sum: number, k: any) => sum + (k.clicks || 0), 0) : 0;
          const convSum = Array.isArray((data as any).checked_keywords) ? (data as any).checked_keywords.reduce((sum: number, k: any) => sum + (k.conversions || 0), 0) : 0;
          const spendSum = Array.isArray((data as any).checked_keywords) ? (data as any).checked_keywords.reduce((sum: number, k: any) => sum + (k.spent_usd || 0), 0) : 0;
          setTotalClicks(clicksSum);
          setTotalConversions(convSum);
          setTotalSpend(Number(spendSum.toFixed(2)));
          setLastUpdated("Just now");

          // Persist refresh to cache
          try {
            if (typeof window !== 'undefined') {
              localStorage.setItem(CACHE_KEY, JSON.stringify({
                ts: Date.now(),
                keywords: mapped,
                campaignResults: Array.isArray((data as any).campaigns) ? (data as any).campaigns : [],
                pausedCount: pausedCt,
                increasedCount: increasedCt,
                totalClicks: clicksSum,
                totalConversions: convSum,
                totalSpend: Number(spendSum.toFixed(2)),
              }));
            }
          } catch {}
        } catch {}
      })();
    }, 20000);
    return () => clearInterval(interval);
  }, [spendThreshold, clickThreshold]);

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

  return (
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

            <Card className="bg-white border-gray-100">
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
                  {error && (
                    <div className="text-center text-sm text-red-600">{error}</div>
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
                      <Button variant="outline" size="sm">
                        <History className="w-3 h-3 mr-1" />
                        Export Log
                      </Button>
                    </div>
                    
                    {optimizationHistory.map((action) => (
                      <div key={action.id} className="border border-gray-100 rounded-lg p-3 lg:p-4">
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
  );
};

export default KeywordOptimizerScreen;




