// "use client";
// import React, { useState, useEffect } from "react";
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
// import { Label } from '@/components/ui/label';
// import { Switch } from '@/components/ui/switch';
// import { Badge } from '@/components/ui/badge';
// import { Progress } from '@/components/ui/progress';
// import Sidebar from "@/components/Sidebar";
// import { Clock, DollarSign, Play, Pause, Settings, AlertTriangle, CheckCircle } from 'lucide-react';
// interface Campaign {
//   id: string;
//   name: string;
//   monthlyBudget: number;
//   currentSpend: number;
//   status: 'active' | 'auto-paused' | 'budget-exceeded';
//   autoPauseEnabled: boolean;
//   autoResumeEnabled: boolean;
//   threshold: number;
//   lastPaused: string | null;
//   nextResumeDate: string | null;
// }
// const BudgetAutomationScreen = () => {
//   const [sidebarOpen, setSidebarOpen] = useState(true);
//   const [selectedCustomer, setSelectedCustomer] = useState("");
//   const [selectedSubAccount, setSelectedSubAccount] = useState("");
  
//   // Budget automation settings
//   const [globalAutoPause, setGlobalAutoPause] = useState(true);
//   const [globalAutoResume, setGlobalAutoResume] = useState(true);
//   const [defaultThreshold, setDefaultThreshold] = useState("90");

//   const [campaigns, setCampaigns] = useState<Campaign[]>([
//      {
//       id: "1",
//       name: "Downtown Condos - Singapore",
//       monthlyBudget: 500,
//       currentSpend: 450,
//       status: "active",
//       autoPauseEnabled: true,
//       autoResumeEnabled: true,
//       threshold: 90,
//       lastPaused: null,
//       nextResumeDate: null
//     },
//     {
//       id: "2",
//       name: "Luxury Homes - Orchard",
//       monthlyBudget: 800,
//       currentSpend: 720,
//       status: "auto-paused",
//       autoPauseEnabled: true,
//       autoResumeEnabled: true,
//       threshold: 90,
//       lastPaused: "2025-09-17",
//       nextResumeDate: "2025-10-01"
//     },
//     {
//       id: "3",
//       name: "Affordable Housing - Tampines",
//       monthlyBudget: 300,
//       currentSpend: 180,
//       status: "active",
//       autoPauseEnabled: false,
//       autoResumeEnabled: false,
//       threshold: 95,
//       lastPaused: null,
//       nextResumeDate: null
//     },
//     {
//       id: "4",
//       name: "Commercial Properties",
//       monthlyBudget: 1000,
//       currentSpend: 950,
//       status: "budget-exceeded",
//       autoPauseEnabled: true,
//       autoResumeEnabled: false,
//       threshold: 85,
//       lastPaused: "2025-09-15",
//       nextResumeDate: null
//     }
  
// ]);
  

//   // Safe localStorage access after component mounts
//   useEffect(() => {
//     setSelectedCustomer(localStorage.getItem('selectedCustomer') || '');
//     setSelectedSubAccount(localStorage.getItem('selectedSubAccount') || '');
//   }, []);

//   const getStatusBadge = (status: string) => {
//     switch (status) {
//       case "active":
//         return <Badge className="bg-green-100 text-green-700 border-green-200"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
//       case "auto-paused":
//         return <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200"><Pause className="w-3 h-3 mr-1" />Auto-Paused</Badge>;
//       case "budget-exceeded":
//         return <Badge className="bg-red-100 text-red-700 border-red-200"><AlertTriangle className="w-3 h-3 mr-1" />Budget Exceeded</Badge>;
//       default:
//         return <Badge className="bg-gray-100 text-gray-700 border-gray-200">Unknown</Badge>;
//     }
//   };

//   const getProgressColor = (percentage: number) => {
//     if (percentage >= 95) return "bg-red-500";
//     if (percentage >= 85) return "bg-yellow-500";
//     return "bg-green-500";
//   };

//   const calculatePercentage = (current: number, total: number) => {
//     return Math.round((current / total) * 100);
//   };

//   const handleManualResume = (campaignId: string) => {
//     setCampaigns(campaigns.map(campaign => 
//       campaign.id === campaignId 
//         ? { ...campaign, status: "active", lastPaused: null }
//         : campaign
//     ));
//   };

//   const handleManualPause = (campaignId: string) => {
//     setCampaigns(campaigns.map(campaign => 
//       campaign.id === campaignId 
//         ? { ...campaign, status: "auto-paused", lastPaused: new Date().toISOString().split('T')[0] }
//         : campaign
//     ));
//   };

//   const toggleCampaignAutomation = (campaignId: string, type: 'pause' | 'resume') => {
//     setCampaigns(campaigns.map(campaign => 
//       campaign.id === campaignId 
//         ? { 
//             ...campaign, 
//             [type === 'pause' ? 'autoPauseEnabled' : 'autoResumeEnabled']: !campaign[type === 'pause' ? 'autoPauseEnabled' : 'autoResumeEnabled']
//           }
//         : campaign
//     ));
//   };

//   return (
//     <div className="flex min-h-screen bg-white">
//       <Sidebar 
//         isOpen={sidebarOpen} 
//         onToggle={() => setSidebarOpen(!sidebarOpen)}
//         onClose={() => setSidebarOpen(false)}
//       />
      
//       {sidebarOpen && (
//         <div 
//           className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
//           onClick={() => setSidebarOpen(false)}
//         />
//       )}

//       <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
//         <div className="p-6 space-y-6">
//           {/* Header */}
//           <div className="flex items-center justify-between">
//             <div>
//               <h1 className="text-3xl font-semibold text-gray-800">Budget Automation</h1>
//               <p className="text-gray-600 mt-1">Automatically manage campaign budgets and prevent overspending</p>
//             </div>
//             <div className="flex items-center gap-4">
//               {!selectedCustomer || !selectedSubAccount ? (
//                 <Badge className="bg-red-100 text-red-700 border-red-200">
//                   <AlertTriangle className="w-3 h-3 mr-1" />
//                   Select MCC & Customer
//                 </Badge>
//               ) : (
//                 <Badge className="bg-green-100 text-green-700 border-green-200">
//                   <CheckCircle className="w-3 h-3 mr-1" />
//                   Connected
//                 </Badge>
//               )}
//             </div>
//           </div>

//           {/* Global Settings Card */}
//           <Card className="shadow-md bg-white border-gray-100">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2 text-gray-800">
//                 <Settings className="w-5 h-5" />
//                 Global Automation Settings
//               </CardTitle>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                 <div className="space-y-2">
//                   <Label className="text-gray-800">Auto-Pause Campaigns</Label>
//                   <div className="flex items-center space-x-2">
//                     <Switch 
//                       checked={globalAutoPause}
//                       onCheckedChange={setGlobalAutoPause}
//                     />
//                     <span className="text-sm text-gray-600">
//                       {globalAutoPause ? "Enabled" : "Disabled"}
//                     </span>
//                   </div>
//                   <p className="text-xs text-gray-500">Automatically pause campaigns when budget threshold is reached</p>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-gray-800">Auto-Resume Campaigns</Label>
//                   <div className="flex items-center space-x-2">
//                     <Switch 
//                       checked={globalAutoResume}
//                       onCheckedChange={setGlobalAutoResume}
//                     />
//                     <span className="text-sm text-gray-600">
//                       {globalAutoResume ? "Enabled" : "Disabled"}
//                     </span>
//                   </div>
//                   <p className="text-xs text-gray-500">Automatically resume campaigns when budget resets monthly</p>
//                 </div>

//                 <div className="space-y-2">
//                   <Label className="text-gray-800">Default Threshold (%)</Label>
//                   <Input
//                     type="number"
//                     value={defaultThreshold}
//                     onChange={(e) => setDefaultThreshold(e.target.value)}
//                     min="50"
//                     max="100"
//                     className="bg-white border-gray-200 text-gray-800"
//                   />
//                   <p className="text-xs text-gray-500">Default budget percentage for auto-pause</p>
//                 </div>
//               </div>

//               <div className="pt-4 border-t border-gray-100">
//                 <Button className="bg-blue-600 hover:bg-blue-700 text-white">
//                   Save Global Settings
//                 </Button>
//               </div>
//             </CardContent>
//           </Card>

//           {/* Campaign Overview Stats */}
//           <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//             <Card className="bg-white border-gray-100">
//               <CardContent className="p-4">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm text-gray-600">Total Campaigns</p>
//                     <p className="text-2xl font-semibold text-gray-800">{campaigns.length}</p>
//                   </div>
//                   <div className="p-2 bg-blue-100 rounded-lg">
//                     <DollarSign className="w-6 h-6 text-blue-600" />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card className="bg-white border-gray-100">
//               <CardContent className="p-4">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm text-gray-600">Active Campaigns</p>
//                     <p className="text-2xl font-semibold text-green-600">
//                       {campaigns.filter(c => c.status === "active").length}
//                     </p>
//                   </div>
//                   <div className="p-2 bg-green-100 rounded-lg">
//                     <CheckCircle className="w-6 h-6 text-green-600" />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card className="bg-white border-gray-100">
//               <CardContent className="p-4">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm text-gray-600">Auto-Paused</p>
//                     <p className="text-2xl font-semibold text-yellow-600">
//                       {campaigns.filter(c => c.status === "auto-paused").length}
//                     </p>
//                   </div>
//                   <div className="p-2 bg-yellow-100 rounded-lg">
//                     <Pause className="w-6 h-6 text-yellow-600" />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>

//             <Card className="bg-white border-gray-100">
//               <CardContent className="p-4">
//                 <div className="flex items-center justify-between">
//                   <div>
//                     <p className="text-sm text-gray-600">Budget Exceeded</p>
//                     <p className="text-2xl font-semibold text-red-600">
//                       {campaigns.filter(c => c.status === "budget-exceeded").length}
//                     </p>
//                   </div>
//                   <div className="p-2 bg-red-100 rounded-lg">
//                     <AlertTriangle className="w-6 h-6 text-red-600" />
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           </div>

//           {/* Campaigns List */}
//           <Card className="shadow-md bg-white border-gray-100">
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2 text-gray-800">
//                 <Clock className="w-5 h-5" />
//                 Campaign Budget Monitoring
//               </CardTitle>
//             </CardHeader>
//             <CardContent>
//               <div className="space-y-4">
//                 {campaigns.map((campaign) => {
//                   const percentage = calculatePercentage(campaign.currentSpend, campaign.monthlyBudget);
                  
//                   return (
//                     <div key={campaign.id} className="border border-gray-100 rounded-lg p-4 space-y-3">
//                       <div className="flex items-start justify-between">
//                         <div className="flex-1">
//                           <div className="flex items-center gap-3 mb-2">
//                             <h3 className="font-medium text-gray-800">{campaign.name}</h3>
//                             {getStatusBadge(campaign.status)}
//                           </div>
                          
//                           <div className="space-y-2">
//                             <div className="flex items-center justify-between text-sm">
//                               <span className="text-gray-600">Budget Progress</span>
//                               <span className="font-medium text-gray-800">
//                                 ${campaign.currentSpend} / ${campaign.monthlyBudget} ({percentage}%)
//                               </span>
//                             </div>
                            
//                             <div className="w-full bg-gray-200 rounded-full h-2">
//                               <div 
//                                 className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(percentage)}`}
//                                 style={{ width: `${Math.min(percentage, 100)}%` }}
//                               />
//                             </div>
//                           </div>

//                           {campaign.lastPaused && (
//                             <p className="text-xs text-gray-500 mt-2">
//                               Last paused: {campaign.lastPaused}
//                               {campaign.nextResumeDate && ` | Resumes: ${campaign.nextResumeDate}`}
//                             </p>
//                           )}
//                         </div>

//                         <div className="flex items-center gap-2 ml-4">
//                           {campaign.status === "auto-paused" || campaign.status === "budget-exceeded" ? (
//                             <Button
                             
//                               onClick={() => handleManualResume(campaign.id)}
//                               className="bg-green-600 hover:bg-green-700 text-white"
//                             >
//                               <Play className="w-3 h-3 mr-1" />
//                               Resume
//                             </Button>
//                           ) : (
//                             <Button
                             
//                               variant="outline"
//                               onClick={() => handleManualPause(campaign.id)}
//                               className="border-gray-200 text-gray-600 hover:bg-gray-50"
//                             >
//                               <Pause className="w-3 h-3 mr-1" />
//                               Pause
//                             </Button>
//                           )}
//                         </div>
//                       </div>

//                       <div className="flex items-center gap-6 pt-2 border-t border-gray-100">
//                         <div className="flex items-center space-x-2">
//                           <Switch 
//                             checked={campaign.autoPauseEnabled}
//                             onCheckedChange={() => toggleCampaignAutomation(campaign.id, 'pause')}
                           
//                           />
//                           <span className="text-xs text-gray-600">Auto-Pause at {campaign.threshold}%</span>
//                         </div>

//                         <div className="flex items-center space-x-2">
//                           <Switch 
//                             checked={campaign.autoResumeEnabled}
//                             onCheckedChange={() => toggleCampaignAutomation(campaign.id, 'resume')}
                           
//                           />
//                           <span className="text-xs text-gray-600">Auto-Resume</span>
//                         </div>

//                         <div className="flex items-center space-x-2">
//                           <Label className="text-xs text-gray-600">Threshold:</Label>
//                           <Input
//                             type="number"
//                             value={campaign.threshold}
//                             onChange={(e) => {
//                               const newThreshold = parseInt(e.target.value);
//                               setCampaigns(campaigns.map(c => 
//                                 c.id === campaign.id 
//                                   ? { ...c, threshold: newThreshold }
//                                   : c
//                               ));
//                             }}
//                             min="50"
//                             max="100"
//                             className="w-16 h-6 text-xs bg-white border-gray-200"
//                           />
//                           <span className="text-xs text-gray-600">%</span>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>

//               {campaigns.length === 0 && (
//                 <div className="text-center py-8">
//                   <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
//                     <DollarSign className="w-8 h-8 text-gray-400" />
//                   </div>
//                   <h3 className="text-gray-800 font-medium mb-2">No Campaigns Found</h3>
//                   <p className="text-gray-600 text-sm">Create some campaigns first to see budget automation controls.</p>
//                 </div>
//               )}
//             </CardContent>
//           </Card>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default BudgetAutomationScreen;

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

  const [automationHistory] = useState<AutomationHistory[]>([
    {
      id: 1,
      campaignName: "Luxury Homes - Orchard",
      action: "Auto-paused",
      reason: "Budget threshold reached (90%)",
      timestamp: "Sep 17, 2025 at 2:30 PM",
      type: "auto-pause"
    },
    {
      id: 2,
      campaignName: "Commercial Properties",
      action: "Budget exceeded",
      reason: "Spent $950 of $1000 budget",
      timestamp: "Sep 15, 2025 at 11:45 AM",
      type: "auto-pause"
    },
    {
      id: 3,
      campaignName: "Downtown Condos - Singapore",
      action: "Warning sent",
      reason: "75% budget threshold reached",
      timestamp: "Sep 16, 2025 at 9:15 AM",
      type: "threshold-warning"
    },
    {
      id: 4,
      campaignName: "All Campaigns",
      action: "Monthly budget reset",
      reason: "Automated monthly reset completed",
      timestamp: "Sep 1, 2025 at 12:00 AM",
      type: "budget-reset"
    }
  ]);

  // Safe localStorage access
  useEffect(() => {
    setSelectedCustomer("Real Estate Pro");
    setSelectedSubAccount("Singapore Properties");
  }, []);

  // Auto-refresh simulation
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdated("Just now");
      setTimeout(() => setLastUpdated("1 min ago"), 60000);
    }, 180000); // 3 minutes

    return () => clearInterval(interval);
  }, []);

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
    setCampaigns(campaigns.map(campaign => 
      campaign.id === campaignId 
        ? { ...campaign, threshold }
        : campaign
    ));
    // TODO: API call to update threshold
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
    setCampaigns(campaigns.map(campaign => 
      campaign.id === campaignId 
        ? { ...campaign, monthlyBudget: budget }
        : campaign
    ));
    // TODO: API call to update budget
    console.log(`API: Update budget for ${campaignId} to $${budget}`);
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
              <h1 className="text-2xl lg:text-3xl font-semibold text-gray-800">Budget Automation</h1>
              <p className="text-gray-600 mt-1 text-sm lg:text-base">AI-powered campaign management - fully automated</p>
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
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4">
            <Card className="bg-white border-gray-100">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs lg:text-sm text-gray-600">Total Campaigns</p>
                    <p className="text-xl lg:text-2xl font-semibold text-gray-800">{campaigns.length}</p>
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
                    <p className="text-xs lg:text-sm text-gray-600">Active</p>
                    <p className="text-xl lg:text-2xl font-semibold text-green-600">
                      {campaigns.filter(c => c.status === "active").length}
                    </p>
                  </div>
                  <div className="p-2 bg-green-100 rounded-lg">
                    <CheckCircle className="w-4 h-4 lg:w-6 lg:h-6 text-green-600" />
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
                      {campaigns.filter(c => c.status === "auto-paused").length}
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
                    <p className="text-xs lg:text-sm text-gray-600">Exceeded</p>
                    <p className="text-xl lg:text-2xl font-semibold text-red-600">
                      {campaigns.filter(c => c.status === "budget-exceeded").length}
                    </p>
                  </div>
                  <div className="p-2 bg-red-100 rounded-lg">
                    <AlertTriangle className="w-4 h-4 lg:w-6 lg:h-6 text-red-600" />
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
                
                {/* Campaigns Tab */}
                <TabsContent value="campaigns" className="space-y-4">
                  {campaigns.map((campaign) => {
                    const percentage = calculatePercentage(campaign.currentSpend, campaign.monthlyBudget);
                    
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
                                value={campaign.threshold}
                                onChange={(e) => handleThresholdChange(campaign.id, parseInt(e.target.value))}
                                min="50"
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
                                onChange={(e) => handleBudgetChange(campaign.id, parseInt(e.target.value))}
                                min="100"
                                className="w-20 h-8 text-xs bg-white border-gray-200"
                              />
                              <span className="text-xs text-gray-600">$</span>
                            </div> */}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {campaigns.length === 0 && (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
                        <DollarSign className="w-8 h-8 text-gray-400" />
                      </div>
                      <h3 className="text-gray-800 font-medium mb-2">No Campaigns Found</h3>
                      <p className="text-gray-600 text-sm">Connect your Google Ads account to see campaigns.</p>
                    </div>
                  )}
                </TabsContent>

                {/* Automation History Tab */}
                <TabsContent value="history" className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <h3 className="font-medium text-gray-800">Recent Actions</h3>
                      <Button variant="outline" size="sm" className="self-start sm:self-auto">
                        <History className="w-3 h-3 mr-1" />
                        Export Log
                      </Button>
                    </div>
                    
                    {automationHistory.map((action) => (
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

                    {automationHistory.length === 0 && (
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