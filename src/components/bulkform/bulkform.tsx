"use client";
import React, { useState } from "react";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import Sidebar from "@/components/Sidebar"
import { bulkCreateCampaigns } from '@/lib/api';

const BulkCampaignForm = () => {
  const [template, setTemplate] = useState("");
  const [budget, setBudget] = useState("");
  const [locations, setLocations] = useState("");
  const [objective, setObjective] = useState("");
  const [campaignCount, setCampaignCount] = useState("");
  const [loading, setLoading] = useState(false);
 const [sidebarOpen, setSidebarOpen] = useState(true);
  const [feedback, setFeedback] = useState<null | string>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const response = await bulkCreateCampaigns({
        template_name: template,
        budget_per_campaign: Number(budget),
        number_of_campaigns: Number(campaignCount)
      });
      const count = Number(campaignCount);
      const successMsg = isNaN(count)
        ? (response.message || "Bulk campaigns created successfully!")
        : `${count} ${count === 1 ? 'campaign' : 'campaigns'} created successfully!`;
      setFeedback(successMsg);
    } catch (error) {
      setFeedback("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
   <div className="flex min-h-screen bg-white">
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

    <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-54' : 'md:ml-0'}`}>
  <div className="flex justify-center items-start min-h-screen pt-10 px-4">
    <div className="w-full max-w-2xl">
      <Card className="shadow-md bg-white border-white">
        <CardContent className="p-6 space-y-5 bg-white">
          <h2 className="text-2xl font-semibold text-gray-800">Bulk Campaign Creator</h2>
          
          <div className="space-y-4">
            {/* Template Selection */}
            <div>
              <Label htmlFor="template" className="text-gray-800">Select Template</Label>
              <select
                id="template"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="">Choose a Template</option>
                <option value="template1">Template 1</option>
                <option value="template2">Template 2</option>
                <option value="template3">Template 3</option>
              </select>
            </div>

            {/* Budget */}
            <div>
              <Label htmlFor="budget" className="text-gray-800">Budget per Campaign (USD)</Label>
              <Input
                id="budget"
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder=""
                required
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Locations */}
            <div>
              <Label htmlFor="locations" className="text-gray-800">Target Locations</Label>
              <Textarea
                id="locations"
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                placeholder=""
                rows={2}
                required
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Objective */}
            <div>
              <Label htmlFor="objective" className="text-gray-800">Campaign Objective</Label>
              <select
                id="objective"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="">Select Objective</option>
                <option value="traffic">Traffic</option>
                <option value="leads">Leads</option>
                <option value="conversions">Conversions</option>
              </select>
            </div>

            {/* Number of Campaigns */}
            <div>
              <Label htmlFor="campaignCount" className="text-gray-800">Number of Campaigns</Label>
              <Input
                id="campaignCount"
                type="number"
                value={campaignCount}
                onChange={(e) => setCampaignCount(e.target.value)}
                placeholder=""
                required
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              disabled={loading}
            >
              {loading ? "Creating Campaigns..." : "Create Bulk Campaigns"}
            </Button>
          </div>

          {/* Feedback */}
          {feedback && (
            <div className="text-center mt-4 text-sm font-medium text-green-600 bg-green-50 p-3 rounded-md">
              {feedback}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
    </div>
    </div>
    </div>
  );
};

export default BulkCampaignForm;

