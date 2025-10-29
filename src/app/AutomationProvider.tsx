"use client";
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { openAutoManageStream, openKeywordOptimizationStream } from "@/lib/api";

// Budget Automation Types
type LiveCampaign = {
  campaignId: string;
  campaignName: string;
  status: 'active' | 'auto-paused';
  lastPaused: string | null;
  customerId: string;
  reason?: string;
  spent?: number;
  budget?: number;
};

// Keyword Optimization Types
type KeywordOptimizationCheckedKeyword = {
  keyword_id: string | number;
  keyword_text?: string;
  keyword?: string;
  spent_usd?: number;
  clicks?: number;
  conversions?: number;
  bid_usd?: number;
  action?: string;
  campaign_name?: string;
  reason?: string;
  old_bid_usd?: number;
  new_bid_usd?: number;
};

// Unified keyword row shape used in context state
type KeywordData = {
  keyword_id: string | number;
  keyword_text?: string;
  keyword?: string;
  spent_usd?: number;
  clicks?: number;
  conversions?: number;
  bid_usd?: number;
  action?: string;
  campaign_name?: string;
  reason?: string;
  old_bid_usd?: number;
  new_bid_usd?: number;
};

type CampaignKeywordItem = {
  keyword_id: string | number;
  keyword_text?: string;
  spent_usd?: number;
  clicks?: number;
  conversions?: number;
  old_bid_usd?: number;
  new_bid_usd?: number;
  reason?: string;
};

type CampaignResult = {
  campaign_id: string;
  campaign_name: string;
  paused_keywords: CampaignKeywordItem[];
  bid_increased_keywords: CampaignKeywordItem[];
};

// History entry types
type AutomationHistoryItem = {
  id: number;
  campaignName: string;
  action: string;
  reason: string;
  timestamp: string;
  type: 'auto-pause' | 'auto-resume' | 'threshold-warning' | 'budget-reset';
};

type OptimizationHistoryItem = {
  id: number;
  keyword: string;
  action: string;
  reason: string;
  timestamp: string;
  type: 'bid-increase' | 'bid-decrease' | 'pause-keyword' | 'resume-keyword';
  bidChange?: string;
};

// Context Type
type Ctx = {
  // Budget Automation
  liveCampaigns: Record<string, LiveCampaign>;
  lastCounts: { total: number; active: number; paused: number };
  budgetConnected: boolean;
  budgetHistory: AutomationHistoryItem[];
  
  // Keyword Optimization
  keywordData: KeywordData[];
  campaignResults: CampaignResult[];
  keywordConnected: boolean;
  keywordStats: {
    pausedCount: number;
    increasedCount: number;
    totalClicks: number;
    totalConversions: number;
    totalSpend: number;
  };
  keywordHistory: OptimizationHistoryItem[];
  
  // Refresh methods
  refreshBudget: () => void;
  refreshKeywords: () => void;
};

const AutomationContext = createContext<Ctx | null>(null);

// Cache keys and TTL
const BUDGET_LIVE_KEY = "automation_budget_live";
const BUDGET_COUNTS_KEY = "automation_budget_counts";
const BUDGET_HISTORY_KEY = "automation_budget_history";
const KEYWORD_DATA_KEY = "automation_keyword_data";
const KEYWORD_RESULTS_KEY = "automation_keyword_results";
const KEYWORD_STATS_KEY = "automation_keyword_stats";
const KEYWORD_HISTORY_KEY = "automation_keyword_history";
const TTL_MS = 10 * 60 * 1000; // 10 minutes cache

export function AutomationProvider({ children }: { children: React.ReactNode }) {
  // Budget Automation State
  const [liveCampaigns, setLiveCampaigns] = useState<Record<string, LiveCampaign>>({});
  const [lastCounts, setLastCounts] = useState({ total: 0, active: 0, paused: 0 });
  const [budgetConnected, setBudgetConnected] = useState(false);
  const [budgetHistory, setBudgetHistory] = useState<AutomationHistoryItem[]>([]);
  
  // Keyword Optimization State
  const [keywordData, setKeywordData] = useState<KeywordData[]>([]);
  const [campaignResults, setCampaignResults] = useState<CampaignResult[]>([]);
  const [keywordConnected, setKeywordConnected] = useState(false);
  const [keywordStats, setKeywordStats] = useState({
    pausedCount: 0,
    increasedCount: 0,
    totalClicks: 0,
    totalConversions: 0,
    totalSpend: 0,
  });
  const [keywordHistory, setKeywordHistory] = useState<OptimizationHistoryItem[]>([]);
  
  // Stream closers
  const budgetStreamRef = useRef<null | (() => void)>(null);
  const keywordStreamRef = useRef<null | (() => void)>(null);
  
  // Account IDs
  const [accountIds, setAccountIds] = useState({ mccId: '', customerId: '' });

  // ============ HYDRATE FROM CACHE ON MOUNT ============
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const now = Date.now();
      
      // Budget cache
      const cachedBudget = localStorage.getItem(BUDGET_LIVE_KEY);
      if (cachedBudget) {
        const parsed = JSON.parse(cachedBudget);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setLiveCampaigns(parsed.data);
        }
      }
      
      const cachedCounts = localStorage.getItem(BUDGET_COUNTS_KEY);
      if (cachedCounts) {
        const parsed = JSON.parse(cachedCounts);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setLastCounts(parsed.data);
        }
      }
      
      // Keyword cache
      const cachedKeywords = localStorage.getItem(KEYWORD_DATA_KEY);
      if (cachedKeywords) {
        const parsed = JSON.parse(cachedKeywords);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setKeywordData(parsed.data);
        }
      }
      
      const cachedResults = localStorage.getItem(KEYWORD_RESULTS_KEY);
      if (cachedResults) {
        const parsed = JSON.parse(cachedResults);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setCampaignResults(parsed.data);
        }
      }
      
      const cachedStats = localStorage.getItem(KEYWORD_STATS_KEY);
      if (cachedStats) {
        const parsed = JSON.parse(cachedStats);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setKeywordStats(parsed.data);
        }
      }

      const cachedBudgetHist = localStorage.getItem(BUDGET_HISTORY_KEY);
      if (cachedBudgetHist) {
        const parsed = JSON.parse(cachedBudgetHist);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setBudgetHistory(parsed.data);
        }
      }

      const cachedKeywordHist = localStorage.getItem(KEYWORD_HISTORY_KEY);
      if (cachedKeywordHist) {
        const parsed = JSON.parse(cachedKeywordHist);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setKeywordHistory(parsed.data);
        }
      }
      
      // Get account IDs
      const mccId = localStorage.getItem('selectedCustomer') || '';
      const customerId = localStorage.getItem('selectedSubAccount') || '';
      setAccountIds({ mccId, customerId });
      
    } catch (e) {
      console.warn('Cache hydration failed:', e);
    }
  }, []);

  // ============ PERSIST TO CACHE ON CHANGES ============
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(BUDGET_LIVE_KEY, JSON.stringify({ ts: Date.now(), data: liveCampaigns }));
    } catch {}
  }, [liveCampaigns]);

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(BUDGET_COUNTS_KEY, JSON.stringify({ ts: Date.now(), data: lastCounts }));
    } catch {}
  }, [lastCounts]);

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(BUDGET_HISTORY_KEY, JSON.stringify({ ts: Date.now(), data: budgetHistory }));
    } catch {}
  }, [budgetHistory]);

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(KEYWORD_DATA_KEY, JSON.stringify({ ts: Date.now(), data: keywordData }));
    } catch {}
  }, [keywordData]);

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(KEYWORD_RESULTS_KEY, JSON.stringify({ ts: Date.now(), data: campaignResults }));
    } catch {}
  }, [campaignResults]);

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(KEYWORD_STATS_KEY, JSON.stringify({ ts: Date.now(), data: keywordStats }));
    } catch {}
  }, [keywordStats]);

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(KEYWORD_HISTORY_KEY, JSON.stringify({ ts: Date.now(), data: keywordHistory }));
    } catch {}
  }, [keywordHistory]);

  // ============ BUDGET AUTOMATION SSE STREAM ============
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      // Require BOTH MCC and Customer IDs before connecting
      if (!accountIds.mccId || !accountIds.customerId) return;
      
      // Close existing stream
      if (budgetStreamRef.current) {
        budgetStreamRef.current();
        budgetStreamRef.current = null;
      }
      
      // Fresh session for this account to avoid stale counts
      setLiveCampaigns({});
      setLastCounts({ total: 0, active: 0, paused: 0 });

      const close = openAutoManageStream({
        mccId: accountIds.mccId,
        customerId: accountIds.customerId,
        onMessage: (data) => {
          setBudgetConnected(true);
          
          const next: Record<string, LiveCampaign> = {};
          
          const upsert = (obj: any, status: 'active' | 'auto-paused') => {
            const key = String(obj.campaign_id);
            next[key] = {
              campaignId: key,
              campaignName: obj.campaign_name || key,
              customerId: obj.customer_id,
              status,
              lastPaused: status === 'auto-paused' ? new Date(data.timestamp || Date.now()).toLocaleString() : null,
              reason: obj.reason,
              spent: typeof obj.spent === 'number' ? obj.spent : undefined,
              budget: typeof obj.budget === 'number' ? obj.budget : undefined,
            };
          };
          
          (data.paused || []).forEach((p: any) => upsert(p, 'auto-paused'));
          (data.resumed || []).forEach((r: any) => upsert(r, 'active'));

          // Merge with existing and compute counts from merged map
          setLiveCampaigns(prev => {
            const merged = { ...prev, ...next } as Record<string, LiveCampaign>;
            const values = Object.values(merged);
            setLastCounts({
              total: values.length,
              active: values.filter(v => v.status === 'active').length,
              paused: values.filter(v => v.status === 'auto-paused').length,
            });
            return merged;
          });

          // Build history items from this payload
          const newItems: AutomationHistoryItem[] = [];
          (data.paused || []).forEach((p: any, idx: number) => {
            newItems.push({
              id: Date.now() + idx,
              campaignName: p.campaign_name || String(p.campaign_id),
              action: 'Auto-paused',
              reason: p.reason || 'Paused by automation',
              timestamp: new Date(data.timestamp || Date.now()).toLocaleString(),
              type: 'auto-pause',
            });
          });
          (data.resumed || []).forEach((r: any, idx: number) => {
            newItems.push({
              id: Date.now() + 1000 + idx,
              campaignName: r.campaign_name || String(r.campaign_id),
              action: 'Auto-resumed',
              reason: r.reason || 'Resumed by automation',
              timestamp: new Date(data.timestamp || Date.now()).toLocaleString(),
              type: 'auto-resume',
            });
          });
          if (Array.isArray(data.errors)) {
            data.errors.forEach((e: any, idx: number) => newItems.push({
              id: Date.now() + 2000 + idx,
              campaignName: e?.campaign_name || 'All Campaigns',
              action: 'Warning',
              reason: e?.message || 'Automation reported an issue',
              timestamp: new Date(data.timestamp || Date.now()).toLocaleString(),
              type: 'threshold-warning',
            }));
          }
          if (newItems.length > 0) {
            setBudgetHistory(prev => {
              const combined = [...newItems, ...prev];
              const seen = new Set<string>();
              const deduped: AutomationHistoryItem[] = [];
              for (const it of combined) {
                const key = `${it.type}|${it.campaignName}|${it.action}|${it.reason}`;
                if (!seen.has(key)) {
                  seen.add(key);
                  deduped.push(it);
                }
              }
              return deduped.slice(0, 100);
            });
          }
        },
        onError: () => {
          setBudgetConnected(false);
        },
      });
      
      budgetStreamRef.current = close;
      
      return () => {
        if (budgetStreamRef.current) {
          budgetStreamRef.current();
          budgetStreamRef.current = null;
        }
        setBudgetConnected(false);
      };
    } catch (e) {
      console.warn('Budget stream error:', e);
      setBudgetConnected(false);
    }
  }, [accountIds.mccId, accountIds.customerId]);

  // ============ KEYWORD OPTIMIZATION SSE STREAM ============
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      // Require BOTH MCC and Customer IDs before connecting
      if (!accountIds.mccId || !accountIds.customerId) return;
      
      // Close existing stream
      if (keywordStreamRef.current) {
        keywordStreamRef.current();
        keywordStreamRef.current = null;
      }
      
      const close = openKeywordOptimizationStream({
        mccId: accountIds.mccId,
        customerId: accountIds.customerId,
        onMessage: (payload) => {
          setKeywordConnected(true);
          
          // Process checked keywords
          if (Array.isArray(payload.checked_keywords)) {
            const filtered = payload.checked_keywords.filter((k: any) => {
              const name = k?.keyword_text || k?.keyword;
              const clicks = Number(k?.clicks || 0);
              const spend = Number(k?.spent_usd || 0);
              const conv = Number(k?.conversions || 0);
              return Boolean(name) && (clicks > 0 || spend > 0 || conv > 0);
            });
            
            setKeywordData(filtered);
            
            // Calculate stats
            const stats = {
              pausedCount: filtered.filter((k: any) => k.action === 'Paused').length,
              increasedCount: filtered.filter((k: any) => k.action?.toLowerCase().includes('increase')).length,
              totalClicks: filtered.reduce((sum: number, k: any) => sum + (k.clicks || 0), 0),
              totalConversions: filtered.reduce((sum: number, k: any) => sum + (k.conversions || 0), 0),
              totalSpend: Number(filtered.reduce((sum: number, k: any) => sum + (k.spent_usd || 0), 0).toFixed(2)),
            };
            
            setKeywordStats(stats);

            // Build keyword history items from checked keywords including reasons
            try {
              const keywordHistoryItems: OptimizationHistoryItem[] = [];
              filtered.forEach((k: any, idx: number) => {
                if (!k?.keyword_text && !k?.keyword) return;
                const action = k.action || 'Evaluated';
                const type: OptimizationHistoryItem['type'] = (action && String(action).toLowerCase().includes('increase'))
                  ? 'bid-increase'
                  : (action === 'Paused' ? 'pause-keyword' : 'resume-keyword');
                keywordHistoryItems.push({
                  id: Date.now() + idx,
                  keyword: String(k.keyword_text || k.keyword || k.keyword_id),
                  action,
                  reason: k.campaign_name ? `${k.reason || ''}${k.reason ? ' · ' : ''}${k.campaign_name}` : (k.reason || ''),
                  timestamp: new Date().toLocaleString(),
                  type,
                  bidChange: (k.old_bid_usd !== undefined && k.new_bid_usd !== undefined) ? `$${k.old_bid_usd} → $${k.new_bid_usd}` : undefined,
                });
              });
              if (keywordHistoryItems.length > 0) {
                setKeywordHistory(prev => {
                  const combined = [...keywordHistoryItems, ...prev];
                  const seen = new Set<string>();
                  const deduped: OptimizationHistoryItem[] = [];
                  for (const it of combined) {
                    const key = `${it.type}|${it.keyword}|${it.action}|${it.reason}|${it.bidChange || ''}`;
                    if (!seen.has(key)) {
                      seen.add(key);
                      deduped.push(it);
                    }
                  }
                  return deduped.slice(0, 100);
                });
              }
            } catch {}
          }
          
          // Process campaign results
          if (Array.isArray(payload.campaigns)) {
            const filtered = payload.campaigns.filter((c: any) => {
              return Boolean(c?.campaign_name) && 
                     ((c?.paused_keywords || []).length + (c?.bid_increased_keywords || []).length) > 0;
            });
            
            setCampaignResults(filtered);

            // Build history entries from campaign-level arrays
            try {
              const items: OptimizationHistoryItem[] = [];
              filtered.forEach((c: any) => {
                (c.paused_keywords || []).forEach((k: any, idx: number) => {
                  items.push({
                    id: Date.now() + idx,
                    keyword: String(k.keyword_text || k.keyword || k.keyword_id),
                    action: 'Paused',
                    reason: c.campaign_name ? `${k.reason || ''}${k.reason ? ' · ' : ''}${c.campaign_name}` : (k.reason || ''),
                    timestamp: new Date().toLocaleString(),
                    type: 'pause-keyword',
                  });
                });
                (c.bid_increased_keywords || []).forEach((k: any, idx: number) => {
                  items.push({
                    id: Date.now() + 1000 + idx,
                    keyword: String(k.keyword_text || k.keyword || k.keyword_id),
                    action: 'Bid Increased',
                    reason: c.campaign_name || '',
                    timestamp: new Date().toLocaleString(),
                    type: 'bid-increase',
                    bidChange: (k.old_bid_usd !== undefined && k.new_bid_usd !== undefined) ? `$${k.old_bid_usd} → $${k.new_bid_usd}` : undefined,
                  });
                });
              });
              if (items.length > 0) setKeywordHistory(prev => {
                const combined = [...items, ...prev];
                const seen = new Set<string>();
                const deduped: OptimizationHistoryItem[] = [];
                for (const it of combined) {
                  const key = `${it.type}|${it.keyword}|${it.action}|${it.reason}|${it.bidChange || ''}`;
                  if (!seen.has(key)) {
                    seen.add(key);
                    deduped.push(it);
                  }
                }
                return deduped.slice(0, 100);
              });
            } catch {}

            // If checked_keywords missing, derive keyword list and stats from campaigns
            if (!Array.isArray(payload.checked_keywords) || payload.checked_keywords.length === 0) {
              const flattened: KeywordData[] = [];
              let clicks = 0, conv = 0, spend = 0, pausedCt = 0, incCt = 0;
              filtered.forEach((c: any) => {
                (c.paused_keywords || []).forEach((k: any) => {
                  const name = k?.keyword_text || k?.keyword;
                  if (!name) return;
                  clicks += Number(k?.clicks || 0);
                  conv += Number(k?.conversions || 0);
                  spend += Number(k?.spent_usd || 0);
                  pausedCt += 1;
                  flattened.push({ ...k, action: 'Paused' });
                });
                (c.bid_increased_keywords || []).forEach((k: any) => {
                  const name = k?.keyword_text || k?.keyword;
                  if (!name) return;
                  incCt += 1;
                  flattened.push({ ...k, action: 'Bid Increased' });
                });
              });
              setKeywordData(flattened);
              setKeywordStats({
                pausedCount: pausedCt,
                increasedCount: incCt,
                totalClicks: clicks,
                totalConversions: conv,
                totalSpend: Number(spend.toFixed(2)),
              });
            }
          }
        },
        onError: () => {
          setKeywordConnected(false);
        },
      });
      
      keywordStreamRef.current = close;
      
      return () => {
        if (keywordStreamRef.current) {
          keywordStreamRef.current();
          keywordStreamRef.current = null;
        }
        setKeywordConnected(false);
      };
    } catch (e) {
      console.warn('Keyword stream error:', e);
      setKeywordConnected(false);
    }
  }, [accountIds.mccId, accountIds.customerId]);

  // ============ LISTEN FOR ACCOUNT CHANGES ============
  useEffect(() => {
    const handleAccountChange = () => {
      const mccId = localStorage.getItem('selectedCustomer') || '';
      const customerId = localStorage.getItem('selectedSubAccount') || '';
      setAccountIds({ mccId, customerId });

      // Clear state to avoid showing stale data from previous account
      setLiveCampaigns({});
      setLastCounts({ total: 0, active: 0, paused: 0 });
      setBudgetHistory([]);
      setKeywordData([]);
      setCampaignResults([]);
      setKeywordStats({ pausedCount: 0, increasedCount: 0, totalClicks: 0, totalConversions: 0, totalSpend: 0 });
      setKeywordHistory([]);
    };
    
    window.addEventListener('accountChanged', handleAccountChange);
    return () => window.removeEventListener('accountChanged', handleAccountChange);
  }, []);

  // ============ REFRESH METHODS ============
  const refreshBudget = () => {
    if (budgetStreamRef.current) {
      budgetStreamRef.current();
    }
    // Will auto-reconnect due to useEffect dependency
    setAccountIds(prev => ({ ...prev }));
  };

  const refreshKeywords = () => {
    if (keywordStreamRef.current) {
      keywordStreamRef.current();
    }
    // Will auto-reconnect due to useEffect dependency
    setAccountIds(prev => ({ ...prev }));
  };

  const value = useMemo<Ctx>(() => ({
    // Budget
    liveCampaigns,
    lastCounts,
    budgetConnected,
    budgetHistory,
    
    // Keywords
    keywordData,
    campaignResults,
    keywordConnected,
    keywordStats,
    keywordHistory,
    
    // Methods
    refreshBudget,
    refreshKeywords,
  }), [
    liveCampaigns, 
    lastCounts, 
    budgetConnected, 
    budgetHistory,
    keywordData, 
    campaignResults, 
    keywordConnected, 
    keywordStats,
    keywordHistory
  ]);

  return <AutomationContext.Provider value={value}>{children}</AutomationContext.Provider>;
}

export function useAutomation() {
  return useContext(AutomationContext);
}