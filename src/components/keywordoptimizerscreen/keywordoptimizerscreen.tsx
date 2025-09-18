"use client";
import React, { useState, useEffect } from "react";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Sidebar from "@/components/Sidebar";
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
  
  // User controls
  const [masterOptimization, setMasterOptimization] = useState(true);
  const [optimizationMode, setOptimizationMode] = useState("balanced"); // conservative, balanced, aggressive

  const [keywords, setKeywords] = useState<Keyword[]>([
    {
      id: "1",
      keyword: "luxury condos singapore",
      clicks: 245,
      spend: 180.50,
      conversions: 12,
      cpc: 0.74,
      conversionRate: 4.9,
      status: "profitable",
      aiAction: "Increased bid +15%",
      lastOptimized: "2 hours ago",
      currentBid: 0.85,
      previousBid: 0.74
    },
    {
      id: "2",
      keyword: "cheap apartments",
      clicks: 156,
      spend: 89.30,
      conversions: 1,
      cpc: 0.57,
      conversionRate: 0.6,
      status: "unprofitable",
      aiAction: "Auto-paused",
      lastOptimized: "1 hour ago",
      currentBid: 0.00,
      previousBid: 0.57
    },
    {
      id: "3",
      keyword: "downtown office space",
      clicks: 89,
      spend: 67.20,
      conversions: 3,
      cpc: 0.75,
      conversionRate: 3.4,
      status: "monitoring",
      aiAction: "Collecting data",
      lastOptimized: "30 mins ago",
      currentBid: 0.75
    },
    {
      id: "4",
      keyword: "orchard road properties",
      clicks: 310,
      spend: 234.50,
      conversions: 18,
      cpc: 0.76,
      conversionRate: 5.8,
      status: "profitable",
      aiAction: "Increased bid +20%",
      lastOptimized: "45 mins ago",
      currentBid: 0.91,
      previousBid: 0.76
    },
    {
      id: "5",
      keyword: "tampines hdb for sale",
      clicks: 67,
      spend: 45.80,
      conversions: 0,
      cpc: 0.68,
      conversionRate: 0.0,
      status: "unprofitable",
      aiAction: "Decreased bid -30%",
      lastOptimized: "15 mins ago",
      currentBid: 0.48,
      previousBid: 0.68
    }
  ]);

  const [optimizationHistory] = useState<OptimizationHistory[]>([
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
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'lg:ml-64' : 'lg:ml-16'}`}>
        <div className="p-4 lg:p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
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

          {/* Master Controls */}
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

          {/* Stats Overview */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Total Keywords</p>
                    <p className="text-xl lg:text-2xl font-semibold text-gray-800">{keywords.length}</p>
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
                    <p className="text-xs lg:text-sm text-gray-600">Profitable</p>
                    <p className="text-xl lg:text-2xl font-semibold text-green-600">
                      {keywords.filter(k => k.status === "profitable").length}
                    </p>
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
                    <p className="text-xs lg:text-sm text-gray-600">Monitoring</p>
                    <p className="text-xl lg:text-2xl font-semibold text-yellow-600">
                      {keywords.filter(k => k.status === "monitoring").length}
                    </p>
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
                    <p className="text-xs lg:text-sm text-gray-600">Unprofitable</p>
                    <p className="text-xl lg:text-2xl font-semibold text-red-600">
                      {keywords.filter(k => k.status === "unprofitable").length}
                    </p>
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
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger value="keywords" className="text-xs lg:text-sm">Keyword Performance</TabsTrigger>
                  <TabsTrigger value="history" className="text-xs lg:text-sm">Optimization History</TabsTrigger>
                </TabsList>
                
                {/* Keywords Tab */}
                <TabsContent value="keywords" className="space-y-4">
                  {keywords.map((keyword) => (
                    <div key={keyword.id} className={`border-l-4 rounded-lg p-4 ${getStatusColor(keyword.status)}`}>
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-3">
                            <h3 className="font-medium text-gray-800 text-sm lg:text-base">"{keyword.keyword}"</h3>
                            {getStatusBadge(keyword.status)}
                          </div>
                          
                          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 text-xs lg:text-sm">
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
                          </div>

                          {/* <div className="mt-3 p-2 bg-gray-50 rounded text-xs">
                            <div className="flex items-center gap-2">
                              <Bot className="w-3 h-3 text-blue-600" />
                              <span className="text-gray-700">
                                AI Action: {keyword.aiAction} • {keyword.lastOptimized}
                              </span>
                            </div>
                          </div> */}
                        </div>

                        {/* Resume button for paused keywords */}
                        {/* {(keyword.status === 'unprofitable' || keyword.status === 'paused') && (
                          <div className="lg:ml-4">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleResumeKeyword(keyword.id)}
                            >
                              <Play className="w-3 h-3 mr-1" />
                              Resume
                            </Button>
                          </div>
                        )} */}
                      </div>
                    </div>
                  ))}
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
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default KeywordOptimizerScreen;