"use client";
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { openAutoManageStream } from "@/lib/api";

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

type Ctx = {
  liveCampaigns: Record<string, LiveCampaign>;
  lastCounts: { total: number; active: number; paused: number };
  connected: boolean;
};

const AutomationContext = createContext<Ctx | null>(null);

const LIVE_KEY = "automation_ctx_live";
const COUNTS_KEY = "automation_ctx_counts";
const TTL_MS = 5 * 60 * 1000; // 5 minutes

export function AutomationProvider({ children }: { children: React.ReactNode }) {
  const [liveCampaigns, setLiveCampaigns] = useState<Record<string, LiveCampaign>>({});
  const [lastCounts, setLastCounts] = useState({ total: 0, active: 0, paused: 0 });
  const [connected, setConnected] = useState(false);
  const streamCloserRef = useRef<null | (() => void)>(null);

  // Hydrate from TTL cache
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const now = Date.now();
      const cachedLive = localStorage.getItem(LIVE_KEY);
      if (cachedLive) {
        const parsed = JSON.parse(cachedLive);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setLiveCampaigns(parsed.data);
        }
      }
      const cachedCounts = localStorage.getItem(COUNTS_KEY);
      if (cachedCounts) {
        const parsed = JSON.parse(cachedCounts);
        if (parsed?.ts && now - parsed.ts < TTL_MS && parsed.data) {
          setLastCounts(parsed.data);
        }
      }
    } catch {}
  }, []);

  // Persist to TTL cache on changes
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(LIVE_KEY, JSON.stringify({ ts: Date.now(), data: liveCampaigns }));
    } catch {}
  }, [liveCampaigns]);
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      localStorage.setItem(COUNTS_KEY, JSON.stringify({ ts: Date.now(), data: lastCounts }));
    } catch {}
  }, [lastCounts]);

  // Open single SSE stream globally
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const mccId = localStorage.getItem('selectedCustomer') || '';
      const customerId = localStorage.getItem('selectedSubAccount') || '';
      if (!mccId) return;
      const close = openAutoManageStream({
        mccId,
        customerId: customerId || undefined,
        onMessage: (data) => {
          setConnected(true);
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

          // Merge with existing to avoid losing previously known campaigns
          setLiveCampaigns(prev => ({ ...prev, ...next }));

          const totalSet = new Set<string>();
          Object.keys({ ...liveCampaigns, ...next }).forEach(k => totalSet.add(k));
          setLastCounts({ total: totalSet.size, active: (data.resumed || []).length, paused: (data.paused || []).length });
        },
        onError: () => setConnected(false),
      });
      streamCloserRef.current = close;
      return () => {
        streamCloserRef.current?.();
        streamCloserRef.current = null;
        setConnected(false);
      };
    } catch {
      // no-op
    }
  }, []);

  const value = useMemo<Ctx>(() => ({ liveCampaigns, lastCounts, connected }), [liveCampaigns, lastCounts, connected]);
  return <AutomationContext.Provider value={value}>{children}</AutomationContext.Provider>;
}

export function useAutomation() {
  return useContext(AutomationContext);
}


