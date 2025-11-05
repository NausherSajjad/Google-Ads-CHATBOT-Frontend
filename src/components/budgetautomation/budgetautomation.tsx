"use client";
import React, { useState, useEffect } from "react";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Sidebar from "@/components/Sidebar";
import { useAutomation } from "@/app/AutomationProvider";
import { adjustCampaignBudget, getRequiredIds, saveThresholds } from "@/lib/api";
import { 
  Clock, 
  DollarSign, 
  Play, 
  Pause, 
  Settings, 
  AlertTriangle, 
  CheckCircle,
  History,
  Bell,
  Bot,
  RefreshCw,
  MapPin,
  Calendar,
  Zap,
  TrendingUp
} from 'lucide-react';

interface Campaign {
  id: string;
  name: string;
  monthlyBudget: number;
  currentSpend: number;
  status: 'active' | 'auto-paused' | 'budget-exceeded' | 'scheduled-pause';
  autoPauseEnabled: boolean;
  autoResumeEnabled: boolean;
  threshold: number;
  lastPaused: string | null;
  nextResumeDate: string | null;
  dailySpend: number;
  predictedExhaustion: string | null;
}

interface AutomationHistory {
  id: number;
  campaignName: string;
  action: string;
  reason: string;
  timestamp: string;
  type: 'auto-pause' | 'auto-resume' | 'threshold-warning' | 'budget-reset';
}

const BudgetAutomationScreen = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedSubAccount, setSelectedSubAccount] = useState("");
  const [lastUpdated, setLastUpdated] = useState("2 mins ago");
  const [nextCheck, setNextCheck] = useState("3 mins");
  
  // Global automation settings (user controls)
  const [globalAutoPause, setGlobalAutoPause] = useState(true);
  const [globalAutoResume, setGlobalAutoResume] = useState(true);
  const [defaultThreshold, setDefaultThreshold] = useState("90");
  const [masterAutomation, setMasterAutomation] = useState(true);

  // Backend status info (read-only displays)
  const [backendStatus] = useState({
    businessHours: "9:00 AM - 6:00 PM (Auto-detected)",
    weekendStatus: "Auto-paused",
    holidayStatus: "Auto-paused",
    geoTargeting: "Singapore only (Active)",
    nextBudgetReset: "October 1, 2025",
    automationHealth: "All systems operational"
  });

  const [campaigns, setCampaigns] = useState<Campaign[]>([
    {
      id: "1",
      name: "Downtown Condos - Singapore",
      monthlyBudget: 500,
      currentSpend: 450,
      status: "active",
      autoPauseEnabled: true,
      autoResumeEnabled: true,
      threshold: 90,
      lastPaused: null,
      nextResumeDate: null,
      dailySpend: 23.5,
      predictedExhaustion: "2 days"
    },
    {
      id: "2",
      name: "Luxury Homes - Orchard",
      monthlyBudget: 800,
      currentSpend: 720,
      status: "auto-paused",
      autoPauseEnabled: true,
      autoResumeEnabled: true,
      threshold: 90,
      lastPaused: "2025-09-17",
      nextResumeDate: "2025-10-01",
      dailySpend: 42.3,
      predictedExhaustion: null
    },
    {
      id: "3",
      name: "Affordable Housing - Tampines",
      monthlyBudget: 300,
      currentSpend: 180,
      status: "active",
      autoPauseEnabled: false,
      autoResumeEnabled: false,
      threshold: 95,
      lastPaused: null,
      nextResumeDate: null,
      dailySpend: 12.8,
      predictedExhaustion: "9 days"
    },
    {
      id: "4",
      name: "Commercial Properties",
      monthlyBudget: 1000,
      currentSpend: 950,
      status: "budget-exceeded",
      autoPauseEnabled: true,
      autoResumeEnabled: false,
      threshold: 85,
      lastPaused: "2025-09-15",
      nextResumeDate: null,
      dailySpend: 55.2,
      predictedExhaustion: null
    }
  ]);

  // Static seed history commented out per request; initialize empty and let SSE/API populate
  const [automationHistory, setAutomationHistory] = useState<AutomationHistory[]>([]);

  // Locally controlled budgets so user can freely type before API persists
  const [editableBudgets, setEditableBudgets] = useState<Record<string, number>>({});
  // Locally controlled thresholds so user can edit smoothly
  const [editableThresholds, setEditableThresholds] = useState<Record<string, number>>({});



  const [prevAutomationMap, setPrevAutomationMap] = useState<Record<string, { status: 'active' | 'auto-paused'; lastPaused: string | null }>>({});
  // const [liveCampaigns, setLiveCampaigns] = useState<Record<string, {
  //   campaignId: string;
  //   campaignName: string;
  //   status: 'active' | 'auto-paused';
  //   lastPaused: string | null;
  //   customerId: string;
  //   reason?: string;
  //   spent?: number;
  //   budget?: number;
  // }>>({});

  // Last counts fallback when stream does not yet populate liveCampaigns
  // const [lastCounts, setLastCounts] = useState<{ total: number; active: number; paused: number }>({ total: 0, active: 0, paused: 0 });
  // // Remove all local state - use provider only
const automation = useAutomation();
const liveCampaigns = automation?.liveCampaigns || {};
const lastCounts = automation?.lastCounts || { total: 0, active: 0, paused: 0 };
const isConnected = automation?.budgetConnected || false;
const budgetHistory = automation?.budgetHistory || [];
  // Safe localStorage access
  // useEffect(() => {
  //   setMounted(true);
  //   setSelectedCustomer("Real Estate Pro");
  //   setSelectedSubAccount("Singapore Properties");
  //   // Hydrate last known data so UI doesn't flash to zero on navigation
  //   try {
  //     const cached = typeof window !== 'undefined' ? localStorage.getItem('budgetAutomation_liveCampaigns') : null;
  //     if (cached) {
  //       const parsed = JSON.parse(cached);
  //       if (parsed && typeof parsed === 'object') {
  //         setLiveCampaigns(parsed);
  //       }
  //     }
  //     const cachedCounts = typeof window !== 'undefined' ? localStorage.getItem('budgetAutomation_lastCounts') : null;
  //     if (cachedCounts) {
  //       const parsedCounts = JSON.parse(cachedCounts);
  //       if (parsedCounts && typeof parsedCounts === 'object') {
  //         setLastCounts(parsedCounts);
  //       }
  //     }
  //   } catch {}
  // }, []);

  // Debug: log live campaigns updates
  useEffect(() => {
    console.log('🔴 Live campaigns updated:', liveCampaigns);
  }, [liveCampaigns]);

  // Auto-refresh simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated("Just now");
      setTimeout(() => setLastUpdated("1 min ago"), 60000);
    }, 180000); // 3 minutes

    return () => clearInterval(interval);
  }, []);

  // Use provider data directly (no local mirror)
  useEffect(() => {
    // no-op: UI reads from provider via liveCampaigns
  }, [automation?.liveCampaigns]);

  // When provider is connected, derive history items from changes in provider live data
  // useEffect(() => {
  //   if (!automation?.connected) return;
  //   const nextMap = automation.liveCampaigns as any as Record<string, { campaignId: string; campaignName: string; status: 'active' | 'auto-paused'; lastPaused: string | null; customerId: string; reason?: string; }>;
  //   if (!nextMap) return;
  //   const newItems: AutomationHistory[] = [];
  //   Object.values(nextMap).forEach((c) => {
  //     const prev = prevAutomationMap[c.campaignId];
  //     if (!prev) {
  //       // first sighting -> create informative entry
  //       newItems.push({
  //         id: Date.now() + Math.floor(Math.random() * 1000),
  //         campaignName: c.campaignName,
  //         action: c.status === 'auto-paused' ? 'Auto-paused' : 'Auto-resumed',
  //         reason: c.reason || (c.status === 'auto-paused' ? 'Paused by automation' : 'Resumed by automation'),
  //         timestamp: new Date().toLocaleString(),
  //         type: c.status === 'auto-paused' ? 'auto-pause' : 'auto-resume',
  //       });
  //     } else if (prev.status !== c.status) {
  //       newItems.push({
  //         id: Date.now() + Math.floor(Math.random() * 1000),
  //         campaignName: c.campaignName,
  //         action: c.status === 'auto-paused' ? 'Auto-paused' : 'Auto-resumed',
  //         reason: c.reason || (c.status === 'auto-paused' ? 'Paused by automation' : 'Resumed by automation'),
  //         timestamp: new Date().toLocaleString(),
  //         type: c.status === 'auto-paused' ? 'auto-pause' : 'auto-resume',
  //       });
  //     }
  //   });
  //   if (newItems.length > 0) {
  //     setAutomationHistory((prev) => {
  //       const merged = [...newItems, ...prev];
  //       return merged.slice(0, 100);
  //     });
  //   }
  //   // remember current snapshot for next diff
  //   const snapshot: Record<string, { status: 'active' | 'auto-paused'; lastPaused: string | null }> = {};
  //   Object.values(nextMap).forEach((c) => { snapshot[c.campaignId] = { status: c.status, lastPaused: c.lastPaused }; });
  //   setPrevAutomationMap(snapshot);
  // }, [automation?.connected, automation?.liveCampaigns]);

  // All streaming is handled by AutomationProvider

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-700 border-green-200 text-xs"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case "auto-paused":
        return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-xs"><Pause className="w-3 h-3 mr-1" />Auto-Paused</Badge>;
      case "budget-exceeded":
        return <Badge className="bg-red-100 text-red-700 border-red-200 text-xs"><AlertTriangle className="w-3 h-3 mr-1" />Budget Exceeded</Badge>;
      case "scheduled-pause":
        return <Badge className="bg-blue-100 text-blue-700 border-blue-200 text-xs"><Clock className="w-3 h-3 mr-1" />Scheduled Pause</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-700 border-gray-200 text-xs">Unknown</Badge>;
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 95) return "bg-red-500";
    if (percentage >= 85) return "bg-yellow-500";
    return "bg-green-500";
  };

  const calculatePercentage = (current: number, total: number) => {
    return Math.round((current / total) * 100);
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'auto-pause':
        return <Pause className="w-4 h-4 text-red-500" />;
      case 'auto-resume':
        return <Play className="w-4 h-4 text-green-500" />;
      case 'threshold-warning':
        return <Bell className="w-4 h-4 text-yellow-500" />;
      case 'budget-reset':
        return <RefreshCw className="w-4 h-4 text-blue-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  // User control handlers (these will be API calls)
  const handleThresholdChange = (campaignId: string, threshold: number) => {
    setEditableThresholds(prev => ({ ...prev, [campaignId]: isNaN(threshold) ? 0 : threshold }));
    setCampaigns(campaigns.map(campaign => 
      campaign.id === campaignId 
        ? { ...campaign, threshold }
        : campaign
    ));
    // TODO: API call to update threshold can be added here when backend ready
    console.log(`API: Update threshold for ${campaignId} to ${threshold}%`);
  };

  const toggleCampaignAutomation = (campaignId: string, enabled: boolean) => {
    setCampaigns(campaigns.map(campaign => 
      campaign.id === campaignId 
        ? { ...campaign, autoPauseEnabled: enabled }
        : campaign
    ));
    // TODO: API call to toggle automation
    console.log(`API: Toggle automation for ${campaignId}: ${enabled}`);
  };

  const handleEmergencyPause = () => {
    // TODO: API call to pause all campaigns immediately
    console.log("API: Emergency pause all campaigns");
  };

  const handleBudgetChange = (campaignId: string, budget: number) => {
    // Update local input state immediately to allow free typing (no API call on change)
    setEditableBudgets(prev => ({ ...prev, [campaignId]: isNaN(budget) ? 0 : budget }));
    setCampaigns(campaigns.map(campaign => 
      campaign.id === campaignId 
        ? { ...campaign, monthlyBudget: budget }
        : campaign
    ));
  };

  const handleSetBudgetThreshold = async (campaignId: string) => {
    if (!campaignId) return;
    
    const campaign = campaigns.find(c => c.id === campaignId);
    const campaignName = campaign?.name || '';
    if (!campaignName) {
      console.warn('Missing campaign name for', campaignId);
      return;
    }
    
    // Get current values from editable state or defaults
    const budgetValue = editableBudgets[campaignId] ?? campaign?.monthlyBudget ?? 0;
    const thresholdValue = editableThresholds[campaignId] ?? campaign?.threshold ?? parseInt(defaultThreshold);
    
    // Check if budget or threshold has been set (non-zero/non-default)
    const hasBudget = budgetValue > 0 && budgetValue !== (campaign?.monthlyBudget ?? 0);
    const hasThreshold = thresholdValue !== (campaign?.threshold ?? parseInt(defaultThreshold));
    
    if (!hasBudget && !hasThreshold) {
      // Nothing to save
      return;
    }
    
    setInitializing(true);
    const errors: string[] = [];
    
    try {
      const { mccId, customerId } = getRequiredIds();
      
      // If budget field is set, call adjustCampaignBudget
      if (hasBudget && budgetValue > 0) {
        try {
          await adjustCampaignBudget({ mccId, customerId, campaignName, newBudget: budgetValue });
          console.log('Budget updated successfully');
        } catch (e) {
          console.error('Failed to adjust budget', e);
          errors.push('Failed to update budget');
        }
      }
      
      // If threshold field is set, call saveThresholds
      if (hasThreshold) {
        try {
          await saveThresholds({
            campaign_id: campaignId,
            threshold_percent: Number.isNaN(Number(thresholdValue)) ? undefined : Number(thresholdValue),
            budget: hasBudget && budgetValue > 0 ? Number(budgetValue) : undefined,
          });
          console.log('Threshold saved successfully');
        } catch (e) {
          console.error('Failed to save thresholds', e);
          errors.push('Failed to save threshold');
        }
      }
      
      // Show success message if no errors
      if (errors.length === 0) {
        // Optionally show a success indicator (could add toast notification here)
        console.log('Settings saved successfully');
      } else {
        console.warn('Some operations failed:', errors.join(', '));
      }
      
    } catch (e) {
      console.error('Error in handleSetBudgetThreshold', e);
    } finally {
      setInitializing(false);
    }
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
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'} ml:0`}>

        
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
          {/* Header */}
           <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
  <div className="text-center lg:text-left w-full lg:w-auto">
    <h1 className="text-2xl lg:text-3xl font-semibold text-gray-800">Budget Automation</h1>
              <p className="text-gray-600 mt-1 text-sm lg:text-base sm:text-center">AI-powered campaign management - fully automated</p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 lg:gap-4">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-green-600" />
                <span className="text-xs lg:text-sm text-gray-600">Last updated: {lastUpdated}</span>
              </div>
              <div className="flex items-center gap-2">
                {masterAutomation ? (
                  <Badge className="bg-green-100 text-green-700 border-green-200 text-xs">
                    <Zap className="w-3 h-3 mr-1" />
                    Automation Active
                  </Badge>
                ) : (
                  <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Automation Disabled
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Master Controls */}
          {/* <Card className="shadow-sm bg-white border-gray-100">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-gray-800 text-lg">
                <Settings className="w-5 h-5" />
                Master Controls
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 lg:gap-6">
                <div className="space-y-2">
                  <Label className="text-gray-800 text-sm">Master Automation</Label>
                  <div className="flex items-center space-x-2">
                    <Switch 
                      checked={masterAutomation}
                      onCheckedChange={setMasterAutomation}
                    />
                    <span className="text-sm text-gray-600">
                      {masterAutomation ? "Enabled" : "Disabled"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-800 text-sm">Default Threshold (%)</Label>
                  <Input
                    type="number"
                    value={defaultThreshold}
                    onChange={(e) => setDefaultThreshold(e.target.value)}
                    min="50"
                    max="100"
                    className="bg-white border-gray-200 text-gray-800"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-gray-800 text-sm">Next Auto-Check</Label>
                  <div className="text-sm text-gray-600 py-2">In {nextCheck}</div>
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

          {/* Backend Status Info */}
          {/* <Card className="shadow-sm bg-blue-50 border-blue-100">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-700">{backendStatus.businessHours}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-700">Weekends: {backendStatus.weekendStatus}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-700">{backendStatus.geoTargeting}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <RefreshCw className="w-4 h-4 text-blue-600" />
                  <span className="text-gray-700">Next reset: {backendStatus.nextBudgetReset}</span>
                </div>
                <div className="flex items-center gap-2 text-sm sm:col-span-2 lg:col-span-2">
                  <Bot className="w-4 h-4 text-green-600" />
                  <span className="text-gray-700">{backendStatus.automationHealth}</span>
                </div>
              </div>
            </CardContent>
          </Card> */}

          {/* Stats Overview */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 lg:gap-4">
            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Total Campaigns</p>
                    <p className="text-xl lg:text-2xl font-semibold text-gray-800">{Object.keys(liveCampaigns).length || lastCounts.total}</p>
                  </div>
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <DollarSign className="w-4 h-4 lg:w-6 lg:h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Auto-Paused</p>
                    <p className="text-xl lg:text-2xl font-semibold text-yellow-600">
                      {Object.values(liveCampaigns).filter(c => c.status === 'auto-paused').length || lastCounts.paused}
                    </p>
                  </div>
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Pause className="w-4 h-4 lg:w-6 lg:h-6 text-yellow-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Resumed</p>
                    <p className="text-xl lg:text-2xl font-semibold text-green-600">
                      {Object.values(liveCampaigns).filter(c => c.status === 'active').length || lastCounts.active}
                    </p>
                  </div>
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Play className="w-4 h-4 lg:w-6 lg:h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content Tabs */}
          <Card className="shadow-sm bg-white border-gray-100">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-gray-800 text-lg">
                <TrendingUp className="w-5 h-5" />
                Campaign Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="campaigns" className="w-full">
                <TabsList className="grid w-full grid-cols-2 lg:grid-cols-2 mb-6">
                  <TabsTrigger value="campaigns" className="text-xs lg:text-sm">Budget Monitoring</TabsTrigger>
                  <TabsTrigger value="history" className="text-xs lg:text-sm">Automation History</TabsTrigger>
                </TabsList>
                
                {/* Campaigns Tab - Render only live SSE campaigns (static fallback commented out) */}
                <TabsContent value="campaigns" className="space-y-4">
                  {Object.keys(liveCampaigns).length > 0 && Object.values(liveCampaigns).map((lc) => ({
                    id: lc.campaignId,
                    name: lc.campaignName,
                    monthlyBudget: typeof lc.budget === 'number' ? lc.budget : 0,
                    currentSpend: typeof lc.spent === 'number' ? lc.spent : 0,
                    status: lc.status === 'auto-paused' ? 'auto-paused' : 'active',
                    autoPauseEnabled: true,
                    autoResumeEnabled: true,
                    threshold: parseInt(defaultThreshold),
                    lastPaused: lc.lastPaused,
                    nextResumeDate: null,
                    dailySpend: 0,
                    predictedExhaustion: null,
                  })).map((campaign) => {
                    const percentage = campaign.monthlyBudget > 0 ? calculatePercentage(campaign.currentSpend, campaign.monthlyBudget) : 0;
                    
                    return (
                      <div key={campaign.id} className="border border-gray-100 rounded-lg p-4 space-y-4">
                        {/* Campaign Header */}
                        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                              <h3 className="font-medium text-gray-800 text-sm lg:text-base">{campaign.name}</h3>
                              {getStatusBadge(campaign.status)}
                            </div>
                            
                            {/* Progress Section */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-xs lg:text-sm">
                                <span className="text-gray-600">Budget Progress</span>
                                <span className="font-medium text-gray-800">
                                  ${campaign.currentSpend} / ${campaign.monthlyBudget} ({percentage}%)
                                </span>
                              </div>
                              
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div 
                                  className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(percentage)}`}
                                  style={{ width: `${Math.min(percentage, 100)}%` }}
                                />
                              </div>
                              
                              {/* Predictive Info */}
                              <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-1">
                                {/* <span className="text-gray-500">Daily pace: ${campaign.dailySpend}</span> */}
                                {campaign.predictedExhaustion && (
                                  <span className="text-gray-500">Budget exhausted in: {campaign.predictedExhaustion}</span>
                                )}
                              </div>
                            </div>

                            {/* Additional Info */}
                            {campaign.lastPaused && (
                              <div className="text-xs text-gray-500 mt-2 p-2 bg-gray-50 rounded">
                                <div> Auto-paused: {campaign.lastPaused}</div>
                                {campaign.nextResumeDate && (
                                  <div> Auto-resumes: {campaign.nextResumeDate}</div>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* User Controls */}
                        <div className="flex flex-col lg:flex-row lg:items-center gap-4 pt-3 border-t border-gray-100">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
                            {/* Automation Toggle */}
                            {/* <div className="flex items-center space-x-2">
                              <Switch 
                                checked={campaign.autoPauseEnabled}
                                onCheckedChange={(enabled) => toggleCampaignAutomation(campaign.id, enabled)}
                              />
                              <span className="text-xs text-gray-600">Enable Automation</span>
                            </div> */}

                            {/* Threshold Control */}
                            <div className="flex items-center space-x-2">
                              <Label className="text-xs text-gray-600 whitespace-nowrap">Threshold:</Label>
                              <Input
                                type="number"
                                value={editableThresholds[campaign.id] ?? campaign.threshold}
                                onChange={(e) => {
                                  const nextVal = e.target.value === '' ? 0 : Number(e.target.value);
                                  handleThresholdChange(campaign.id, Number.isNaN(nextVal) ? 0 : nextVal);
                                }}
                                min="0"
                                max="100"
                                className="w-16 h-8 text-xs bg-white border-gray-200"
                              />
                              <span className="text-xs text-gray-600">%</span>
                            </div>

                            {/* Budget Control */}
                            {/* <div className="flex items-center space-x-2">
                              <Label className="text-xs text-gray-600 whitespace-nowrap">Budget:</Label>
                              <Input
                                type="number"
                                value={campaign.monthlyBudget}
                                onChange={(e) => handleBudgetChange(campaign.id, parseInt(e.target.value || '0'), campaign.name)}
                               
                                className="w-20 h-8 text-xs bg-white border-gray-200"
                              />
                              <span className="text-xs text-gray-600">$</span>
                            </div> */}
                            <div className="flex items-center space-x-2">
                              <Label className="text-xs text-gray-600 whitespace-nowrap">Budget:</Label>
                              <Input
                                type="number"
                                value={editableBudgets[campaign.id] ?? campaign.monthlyBudget}
                                onChange={(e) => {
                                  const nextVal = e.target.value === '' ? 0 : Number(e.target.value);
                                  handleBudgetChange(campaign.id, Number.isNaN(nextVal) ? 0 : nextVal);
                                }}
                                min="0"
                                className="w-20 h-8 text-xs bg-white border-gray-200"
                              />
                              <span className="text-xs text-gray-600">$</span>
                            </div>

                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleSetBudgetThreshold(campaign.id)}
                              disabled={initializing}
                              className="h-8 px-3 text-xs border-gray-200"
                            >
                              {initializing ? 'Saving...' : 'Set'}
                            </Button>

                          </div>
    </div>
    {initializing && (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[100] px-4">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-lg flex items-center space-x-3 max-w-sm w-full">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          <p className="text-gray-700">Loading budget automation...</p>
        </div>
      </div>
    )}
                      </div>
                    );
                  })}

                  {Object.keys(liveCampaigns).length === 0 && (
                    <div className="text-center py-8">
                      {/* <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <DollarSign className="w-8 h-8 text-gray-400" />
                      </div> */}
                      <h3 className="text-gray-800 font-medium mb-2">No Campaigns Found</h3>
                      <p className="text-gray-600 text-sm">Waiting for automation data...</p>
                    </div>
                  )}
                </TabsContent>

                {/* Automation History Tab */}
                <TabsContent value="history" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <h3 className="font-medium text-gray-800">Recent Actions</h3>
                      {/* <Button variant="outline" size="sm" className="self-start sm:self-auto">
                        <History className="w-3 h-3 mr-1" />
                        Export Log
                      </Button> */}
                    </div>
                    
                    {(budgetHistory as any[]).map((action) => (
                      <div key={action.id} className="border border-gray-100 rounded-lg p-3 lg:p-4">
                        <div className="flex items-start gap-3">
                          <div className="mt-1">
                            {getActionIcon(action.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2">
                              <div>
                                <p className="font-medium text-sm text-gray-800">{action.campaignName}</p>
                                <p className="text-xs text-gray-600">{action.action}: {action.reason}</p>
                                <p className="text-xs text-gray-500 mt-1">{action.timestamp}</p>
                              </div>
                              <Badge 
                                variant={action.type === 'auto-pause' || action.type === 'threshold-warning' ? 'destructive' : 'default'}
                                className="self-start lg:self-auto text-xs"
                              >
                                {action.action}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}

                    {(budgetHistory as any[]).length === 0 && (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <History className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="text-gray-800 font-medium mb-2">No History Yet</h3>
                        <p className="text-gray-600 text-sm">Automation actions will appear here.</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default BudgetAutomationScreen;