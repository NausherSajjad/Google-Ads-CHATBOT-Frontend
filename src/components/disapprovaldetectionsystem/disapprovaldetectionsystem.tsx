"use client";
import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Sidebar from "@/components/Sidebar";
import { openDisapprovalDetectionStream, DisapprovalAlert } from "@/lib/api";
import { 
  Bell,
  AlertTriangle, 
  CheckCircle,
  Eye,
  Search,
  Zap
} from 'lucide-react';

interface SimpleAlert {
  id: string;
  type: 'ad' | 'keyword' | 'extension';
  campaignName: string;
  itemName: string;
  reason: string;
  timestamp: string;
  status: 'new' | 'seen';
}

const DisapprovalDetectionScreen = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [alerts, setAlerts] = useState<SimpleAlert[]>([]);
  const [liveAlerts, setLiveAlerts] = useState<DisapprovalAlert[]>([]);
  const [checkedEntities, setCheckedEntities] = useState<any[]>([]);
  const [connected, setConnected] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const streamCloserRef = useRef<null | (() => void)>(null);
  
  // Static fallback commented out per request (keep for future reference)
  // const staticAlerts: SimpleAlert[] = [
  //   { id: "1", type: "ad", campaignName: "Luxury Condos - Orchard", itemName: "Premium Condo Ad", reason: "Ad disapproved - Misleading content policy violation", timestamp: "2 hours ago", status: "new" },
  //   { id: "2", type: "keyword", campaignName: "Downtown Properties", itemName: "cheap singapore homes", reason: "Keyword disapproved - Policy violation detected", timestamp: "4 hours ago", status: "new" },
  //   { id: "3", type: "extension", campaignName: "Commercial Properties", itemName: "Sitelink Extension", reason: "Extension disapproved - Prohibited content found", timestamp: "6 hours ago", status: "seen" },
  //   { id: "4", type: "ad", campaignName: "Tampines Housing", itemName: "HDB Sales Ad", reason: "Landing page not working - Destination issue", timestamp: "1 day ago", status: "seen" },
  //   { id: "5", type: "keyword", campaignName: "Orchard Properties", itemName: "guaranteed approval loan", reason: "Keyword violates financial services policy", timestamp: "1 day ago", status: "seen" }
  // ];

  // Convert live alerts to SimpleAlert format
  const convertLiveAlerts = (liveAlerts: DisapprovalAlert[]): SimpleAlert[] => {
    return liveAlerts.map((alert, index) => ({
      id: `live_${alert.ad_id}_${index}`,
      type: "ad" as const,
      campaignName: `Campaign ${alert.campaign_id}`,
      itemName: alert.name || `Ad ${alert.ad_id}`,
      reason: alert.reasons.join(", "),
      timestamp: "Just now",
      status: "new" as const
    }));
  };

  useEffect(() => { setMounted(true); }, []);

  // Open SSE stream for disapproval detection - require BOTH IDs
  useEffect(() => {
    try {
      const mccId = typeof window !== 'undefined' ? (localStorage.getItem('selectedCustomer') || '') : '';
      const customerId = typeof window !== 'undefined' ? (localStorage.getItem('selectedSubAccount') || '') : '';
      if (!mccId || !customerId) return;

      setInitializing(true);
      const close = openDisapprovalDetectionStream({
        mccId,
        customerId,
        onMessage: (data) => {
          console.log('Disapproval Detection SSE payload:', data);
          setConnected(true);
          setInitializing(false);
          if (Array.isArray(data.checked_entities)) setCheckedEntities(data.checked_entities);
          if (Array.isArray(data.disapproved_entities)) setLiveAlerts(data.disapproved_entities);
        },
        onError: (err) => {
          console.warn('Disapproval Detection SSE error', err);
          setConnected(false);
          setInitializing(false);
          try { streamCloserRef.current?.(); } catch {}
          streamCloserRef.current = null;
        }
      });
      streamCloserRef.current = close;
      return () => close();
    } catch (e) {
      console.warn('Failed to open disapproval detection stream', e);
    }
  }, []);

  // Trigger a one-time API call once BOTH IDs are selected
  useEffect(() => {
    if (!mounted) return;
    const mccId = typeof window !== 'undefined' ? (localStorage.getItem('selectedCustomer') || '') : '';
    const customerId = typeof window !== 'undefined' ? (localStorage.getItem('selectedSubAccount') || '') : '';
    if (!mccId || !customerId) return;
    setInitializing(true);
    // Simple warm-up fetch to the SSE endpoint (non-blocking)
    (async () => {
      try {
        const url = new URL('http://127.0.0.1:8000/disapproval_detection_stream');
        url.searchParams.set('mcc_id', mccId);
        url.searchParams.set('customer_id', customerId);
        const res = await fetch(url.toString());
        try {
          const json = await res.json();
          if (json) {
            if (Array.isArray(json.checked_entities)) setCheckedEntities(json.checked_entities);
            if (Array.isArray(json.disapproved_entities)) setLiveAlerts(json.disapproved_entities);
          }
        } catch {}
      } catch (e) {
      } finally {
        setInitializing(false);
      }
    })();
  }, [mounted]);

  // Use live alerts; if none, show static UI derived from checked_entities
  const displayAlerts = liveAlerts.length > 0 ? convertLiveAlerts(liveAlerts) : [];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "ad":
        return <Eye className="w-4 h-4 text-blue-600" />;
      case "keyword":
        return <Search className="w-4 h-4 text-green-600" />;
      case "extension":
        return <Zap className="w-4 h-4 text-purple-600" />;
      default:
        return <AlertTriangle className="w-4 h-4 text-gray-600" />;
    }
  };



  const newAlertsCount = displayAlerts.filter(a => a.status === 'new').length;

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
        <div className="p-4 lg:p-6 space-y-6">
          {/* Simple Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
  <div className="text-center lg:text-left w-full lg:w-auto">
    <h1 className="text-2xl lg:text-3xl font-semibold text-gray-800">Disapproval Alerts</h1>
              <p className="text-gray-600 mt-1 text-sm lg:text-base">Real-time notifications for policy violations</p>
            </div>
            <div className="flex items-center gap-4">
              {connected && (
                <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                  <Bell className="w-3 h-3 mr-1" />
                  Live Monitoring
                </Badge>
              )}
              {newAlertsCount > 0 ? (
                <Badge className="bg-red-100 text-red-700 border-red-200">
                  <Bell className="w-3 h-3 mr-1" />
                  {newAlertsCount} New Alerts
                </Badge>
              ) : (
                <Badge className="bg-green-100 text-green-700 border-green-200">
                  <CheckCircle className="w-3 h-3 mr-1" />
                  All Caught Up
                </Badge>
              )}
            </div>
          </div>

          {/* Simple Notifications List */}
          <Card className="shadow-sm bg-white border-gray-100">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-gray-800">
                <Bell className="w-5 h-5" />
                Recent Alerts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {displayAlerts.map((alert) => (
                <div 
                  key={alert.id} 
                  className={`flex items-start gap-4 p-4 rounded-lg border transition-all duration-200 ${
                    alert.status === 'new' 
                      ? 'border-red-200 bg-red-50' 
                      : 'border-gray-200 bg-white hover:bg-gray-50'
                  }`}
                >
                  {/* Type Icon */}
                  <div className="mt-1">
                    {getTypeIcon(alert.type)}
                  </div>
                  
                  {/* Alert Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-gray-800 text-sm">
                            {alert.itemName}
                          </h3>
                          {alert.status === 'new' && (
                            <Badge className="bg-red-500 text-white text-xs">NEW</Badge>
                          )}
                        </div>
                        
                        <p className="text-xs text-gray-600 mb-1">
                          Campaign: {alert.campaignName}
                        </p>
                        
                        <p className="text-sm text-gray-700 mb-2">
                          {alert.reason}
                        </p>
                        
                        <p className="text-xs text-gray-500">
                          {alert.timestamp}
                        </p>
                      </div>
                      
                   
                    
                    </div>
                  </div>
                </div>
              ))}

              {displayAlerts.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-gray-800 font-medium mb-2">No Alerts</h3>
                  <p className="text-gray-600 text-sm">All your ads are running smoothly!</p>
                </div>
              )}
            </CardContent>
          </Card>
      </div>
    </div>
    {initializing && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] px-4">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg flex items-center space-x-3 max-w-sm w-full">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <p className="text-gray-700">Connecting to disapproval detection...</p>
        </div>
      </div>
    )}
    </div>
  );
};

export default DisapprovalDetectionScreen;