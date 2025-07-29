"use client";
import React, { useState } from "react";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

const BulkCampaignForm = () => {
  const [template, setTemplate] = useState("");
  const [budget, setBudget] = useState("");
  const [locations, setLocations] = useState("");
  const [objective, setObjective] = useState("");
  const [campaignCount, setCampaignCount] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<null | string>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      await new Promise((res) => setTimeout(res, 1000));
      setFeedback("Bulk campaigns created successfully!");
    } catch (error) {
      setFeedback("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-10 px-4">
      <Card className="shadow-md">
        <CardContent className="p-6 space-y-5">
          <h2 className="text-2xl font-semibold text-gray-800">Bulk Campaign Creator</h2>
          
          <div className="space-y-4">
            {/* Template Selection */}
            <div>
              <Label htmlFor="template">Select Template</Label>
              <select
                id="template"
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
              <Label htmlFor="budget">Budget per Campaign (USD)</Label>
              <Input
                id="budget"
                type="number"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                placeholder=""
                required
              />
            </div>

            {/* Locations */}
            <div>
              <Label htmlFor="locations">Target Locations</Label>
              <Textarea
                id="locations"
                value={locations}
                onChange={(e) => setLocations(e.target.value)}
                placeholder=""
                rows={2}
                required
              />
            </div>

            {/* Objective */}
            <div>
              <Label htmlFor="objective">Campaign Objective</Label>
              <select
                id="objective"
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
              <Label htmlFor="campaignCount">Number of Campaigns</Label>
              <Input
                id="campaignCount"
                type="number"
                value={campaignCount}
                onChange={(e) => setCampaignCount(e.target.value)}
                placeholder=""
                required
              />
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              className="w-full"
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
  );
};

export default BulkCampaignForm;