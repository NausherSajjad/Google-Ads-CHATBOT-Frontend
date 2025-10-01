"use client";
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Shield, 
  Ban, 
  DollarSign,
  Filter
} from 'lucide-react';

interface BlockedKeyword {
  id: string;
  keyword: string;
  campaign: string;
  blockedDate: string;
  savedAmount: number;
  blockedClicks: number;
  reason: string;
}

const NegativeKeywords = () => {
  // This data will come from your backend API
  const [blockedKeywords] = useState<BlockedKeyword[]>([
    {
      id: "1",
      keyword: "singapore condo news",
      campaign: "Luxury Condos Campaign", 
      blockedDate: "Sep 18, 2025",
      savedAmount: 32.50,
      blockedClicks: 45,
      reason: "News content, not buying intent"
    },
    {
      id: "2",
      keyword: "singapore condo rental",
      campaign: "Downtown Properties",
      blockedDate: "Sep 17, 2025", 
      savedAmount: 28.90,
      blockedClicks: 38,
      reason: "Rental searches, not purchase intent"
    },
    {
      id: "3",
      keyword: "cheap apartments",
      campaign: "All Campaigns",
      blockedDate: "Sep 16, 2025",
      savedAmount: 45.20,
      blockedClicks: 67,
      reason: "Low-quality leads, budget wastage"
    },
    {
      id: "4", 
      keyword: "singapore hotels booking",
      campaign: "Luxury Condos Campaign",
      blockedDate: "Sep 15, 2025",
      savedAmount: 19.80,
      blockedClicks: 23,
      reason: "Hotel booking intent, not real estate"
    }
  ]);

  const totalSaved = blockedKeywords.reduce((sum, keyword) => sum + keyword.savedAmount, 0);
  const totalBlocked = blockedKeywords.reduce((sum, keyword) => sum + keyword.blockedClicks, 0);

  return (
    <Card className="shadow-sm bg-white border-gray-100">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-gray-800 text-lg">
          <Shield className="w-5 h-5" />
          Blocked Keywords ({blockedKeywords.length})
        </CardTitle>
        <p className="text-sm text-gray-600">AI automatically blocked these irrelevant search terms</p>
      </CardHeader>
      <CardContent>
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-green-50 border border-green-100 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-green-600" />
              <div>
                <p className="text-xs text-green-600">Money Saved</p>
                <p className="text-lg font-semibold text-green-700">${totalSaved.toFixed(2)}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-xs text-blue-600">Clicks Blocked</p>
                <p className="text-lg font-semibold text-blue-700">{totalBlocked}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Blocked Keywords List */}
        <div className="space-y-3">
          {blockedKeywords.map((keyword) => (
            <div key={keyword.id} className="border border-gray-100 rounded-lg p-3 bg-red-50">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Ban className="w-4 h-4 text-red-500" />
                    <h3 className="font-medium text-gray-800 text-sm">"{keyword.keyword}"</h3>
                    <Badge className="bg-red-100 text-red-700 border-red-200 text-xs">Blocked</Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                    <div>
                      <span className="text-gray-500">Campaign:</span>
                      <div className="font-medium text-gray-700">{keyword.campaign}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Blocked:</span>
                      <div className="font-medium text-gray-700">{keyword.blockedDate}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Saved:</span>
                      <div className="font-medium text-green-600">${keyword.savedAmount}</div>
                    </div>
                    <div>
                      <span className="text-gray-500">Clicks:</span>
                      <div className="font-medium text-blue-600">{keyword.blockedClicks}</div>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-600 mt-2 bg-white p-2 rounded border">
                    <strong>Reason:</strong> {keyword.reason}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {blockedKeywords.length === 0 && (
          <div className="text-center py-8">
            <Shield className="w-12 h-12 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">No keywords blocked yet</p>
            <p className="text-xs text-gray-400">AI will automatically block irrelevant search terms</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NegativeKeywords;