"use client";
import React, { useState, useEffect } from "react";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Edit, Trash2, Plus, RefreshCw } from 'lucide-react';
import Sidebar from "@/components/Sidebar"
import Link from "next/link"
import { getBudgets, BudgetData } from "@/utils/api";

// Template interface
interface Template {
  id: string;
  name: string;
  description: string;
  defaultBudget: string;
  defaultLocations: string;
  defaultObjective: string;
  createdAt: string;
}

const TemplateManagement = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [currentView, setCurrentView] = useState<'list' | 'form'>('list');
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<null | string>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [budgets, setBudgets] = useState<BudgetData[]>([]);
  const [loadingBudgets, setLoadingBudgets] = useState(true);
  const [budgetError, setBudgetError] = useState<string | null>(null);

  // Load budgets on component mount
  useEffect(() => {
    loadBudgets();
  }, []);

  const loadBudgets = async () => {
    try {
      setLoadingBudgets(true);
      setBudgetError(null);
      const response = await getBudgets();
      setBudgets(response.budgets || []);
    } catch (err: any) {
      setBudgetError(err.message || 'Failed to load budgets');
      console.error('Error loading budgets:', err);
    } finally {
      setLoadingBudgets(false);
    }
  };

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    defaultBudget: '',
    defaultLocations: '',
    defaultObjective: ''
  });

  const handleEdit = (template: Template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description,
      defaultBudget: template.defaultBudget,
      defaultLocations: template.defaultLocations,
      defaultObjective: template.defaultObjective
    });
    setCurrentView('form');
  };

  const handleDelete = (templateId: string) => {
    setTemplates(templates.filter(t => t.id !== templateId));
    setFeedback('Template deleted successfully!');
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleAddNew = () => {
    setEditingTemplate(null);
    setFormData({
      name: '',
      description: '',
      defaultBudget: '',
      defaultLocations: '',
      defaultObjective: ''
    });
    // Simulate navigation to /template
    console.log('Navigating to /template for new template creation');
    setCurrentView('form');
  };

  const handleFormSubmit = async () => {
    setLoading(true);
    setFeedback(null);

    try {
      await new Promise((res) => setTimeout(res, 1000));
      
      if (editingTemplate) {
        // Update existing template
        setTemplates(templates.map(t => 
          t.id === editingTemplate.id 
            ? { ...t, ...formData }
            : t
        ));
        setFeedback('Template updated successfully!');
      } else {
        // Add new template
        const newTemplate: Template = {
          id: Date.now().toString(),
          ...formData,
          createdAt: new Date().toISOString().split('T')[0]
        };
        setTemplates([...templates, newTemplate]);
        setFeedback('Template created successfully!');
      }
      
      setCurrentView('list');
    } catch (error) {
      setFeedback('Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Template List Component
//   const TemplateList = () => (
//     <div className="flex min-h-screen bg-gray-50">
//       <Sidebar 
//     isOpen={sidebarOpen} 
//     onToggle={() => setSidebarOpen(!sidebarOpen)}
//     onClose={() => setSidebarOpen(false)}
//   />
  
//   {sidebarOpen && (
//     <div 
//       className="md:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
//       onClick={() => setSidebarOpen(false)}
//     />
//   )}
//    <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-54' : 'md:ml-0'}`}>
//     <div className="flex-1 transition-all duration-300">
//   <div className="flex justify-center items-start min-h-screen pt-10 px-4">
//       <div className="max-w-7xl mx-auto space-y-8">
//       <Card className="shadow-md">
//         <CardContent className="p-6 space-y-5">
//           <div className="flex justify-between items-center">
//             <h2 className="text-2xl font-semibold text-gray-800">Google Ads Templates</h2>
//             <Link href="/template">
//             <Button  className="flex items-center gap-2">
//               <Plus size={16} />
//               Create New Template
//             </Button>
//             </Link>
//           </div>

//           {/* Templates Grid */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
//             {templates.map((template) => (
//               <Card key={template.id} className="border border-gray-200 hover:shadow-md transition-shadow">
//                 <CardContent className="p-4">
//                   <div className="space-y-3">
//                     <div>
//                       <h3 className="font-semibold text-lg text-gray-800">{template.name}</h3>
//                       <p className="text-sm text-gray-600 mt-1">{template.description}</p>
//                     </div>
                    
//                     <div className="space-y-2 text-sm">
//                       <div><span className="font-medium">Default Budget:</span> ${template.defaultBudget}</div>
//                       <div><span className="font-medium">Target Locations:</span> {template.defaultLocations}</div>
//                       <div><span className="font-medium">Campaign Objective:</span> {template.defaultObjective || 'Not specified'}</div>
//                       {/* <div><span className="font-medium">Created by:</span> {template.createdBy}</div> */}
//                       <div><span className="font-medium">Created on:</span> {template.createdAt}</div>
//                     </div>

//                     <div className="flex gap-2 pt-2">
//                       <Button
//                         onClick={() => handleEdit(template)}
//                         variant="outline"
//                         size="sm"
//                         className="flex items-center gap-1"
//                       >
//                         <Edit size={14} />
//                         Edit
//                       </Button>
//                       <Button
//                         onClick={() => handleDelete(template.id)}
//                         variant="outline"
//                         size="sm"
//                         className="flex items-center gap-1 text-red-600 hover:text-red-700"
//                       >
//                         <Trash2 size={14} />
//                         Delete
//                       </Button>
//                     </div>
//                   </div>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>

//           {templates.length === 0 && (
//             <div className="text-center py-8 text-gray-500">
//               No Google Ads templates found. Create your first template to get started!
//             </div>
//           )}
//         </CardContent>
//       </Card>
//     </div>
//    </div>
//    </div>
//    </div>
// </div>
//   );

const TemplateList = () => (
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
    
    {/* COPY THE EXACT STRUCTURE FROM YOUR TEMPLATE FORM */}
    <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-54' : 'md:ml-0'}`}>
      <div className="flex justify-center items-start min-h-screen pt-10 px-4">
        <div className="w-full max-w-7xl">
          <Card className="shadow-md">
            <CardContent className="p-6 space-y-5">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-800">Google Ads Templates</h2>
                <Link href="/template">
                  <Button className="flex items-center gap-2">
                    <Plus size={16} />
                    Create New Template
                  </Button>
                </Link>
              </div>

              {/* Templates Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                {templates.map((template) => (
                  <Card key={template.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-semibold text-lg text-gray-800">{template.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          <div><span className="font-medium">Default Budget:</span> ${template.defaultBudget}</div>
                          <div><span className="font-medium">Target Locations:</span> {template.defaultLocations}</div>
                          <div><span className="font-medium">Campaign Objective:</span> {template.defaultObjective || 'Not specified'}</div>
                          <div><span className="font-medium">Created on:</span> {template.createdAt}</div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            onClick={() => handleEdit(template)}
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1"
                          >
                            <Edit size={14} />
                            Edit
                          </Button>
                          <Button
                            onClick={() => handleDelete(template.id)}
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 size={14} />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {templates.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No Google Ads templates found. Create your first template to get started!
                </div>
              )}

              {/* Budgets Section */}
              <div className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Campaign Budgets</h3>
                  <Button 
                    onClick={loadBudgets} 
                    variant="outline" 
                    size="sm"
                    disabled={loadingBudgets}
                    className="flex items-center gap-2"
                  >
                    <RefreshCw className={`w-4 h-4 ${loadingBudgets ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </div>

                {loadingBudgets ? (
                  <div className="text-center py-4">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                    <p className="text-gray-600">Loading budgets...</p>
                  </div>
                ) : budgetError ? (
                  <div className="text-center py-4">
                    <p className="text-red-600 mb-2">{budgetError}</p>
                    <Button onClick={loadBudgets} variant="outline" size="sm">
                      Retry
                    </Button>
                  </div>
                ) : budgets.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {budgets.map((budget) => (
                      <Card key={budget.id} className="border border-gray-200 hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="space-y-2">
                            <h4 className="font-semibold text-gray-800 truncate">{budget.name}</h4>
                            <div className="text-sm text-gray-600">
                              <span className="font-medium">Budget:</span> ${(budget.amount_micros / 1000000).toFixed(2)}
                            </div>
                            <div className="text-xs text-gray-500">
                              ID: {budget.id}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No budgets found. Create some campaigns to see budget data here.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </div>
);
  const TemplateForm = () => (
    <div className="max-w-2xl mx-auto mt-10 px-4">
      <Card className="shadow-md">
        <CardContent className="p-6 space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-gray-800">
              {editingTemplate ? 'Edit Google Ads Template' : 'Create New Google Ads Template'}
            </h2>
            <Button 
              onClick={() => setCurrentView('list')} 
              variant="outline"
            >
              Back to Templates
            </Button>
          </div>
          
          <div className="space-y-4">
            {/* Template Name */}
            <div>
              <Label htmlFor="name">Template Name</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="e.g. Search Campaign - Electronics Store"
                required
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description">Template Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="e.g. Google Ads search campaign for electronics and gadgets"
                rows={2}
              />
            </div>

            {/* Default Budget */}
            <div>
              <Label htmlFor="defaultBudget">Default Budget (USD)</Label>
              <Input
                id="defaultBudget"
                type="number"
                value={formData.defaultBudget}
                onChange={(e) => handleInputChange('defaultBudget', e.target.value)}
                placeholder="e.g. 1000"
              />
            </div>

            {/* Default Locations */}
            <div>
              <Label htmlFor="defaultLocations">Default Target Locations</Label>
              <Textarea
                id="defaultLocations"
                value={formData.defaultLocations}
                onChange={(e) => handleInputChange('defaultLocations', e.target.value)}
                placeholder="e.g. United States, Canada, United Kingdom"
                rows={2}
              />
            </div>

            {/* Default Objective */}
            <div>
              <Label htmlFor="defaultObjective">Default Campaign Objective (Optional)</Label>
              <select
                id="defaultObjective"
                value={formData.defaultObjective}
                onChange={(e) => handleInputChange('defaultObjective', e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Select Default Objective</option>
                <option value="traffic">Drive Website Traffic</option>
                <option value="leads">Generate Leads</option>
                <option value="conversions">Increase Conversions</option>
                <option value="awareness">Brand Awareness</option>
                <option value="app-promotion">App Promotion</option>
              </select>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleFormSubmit}
              className="w-full"
              disabled={loading}
            >
              {loading 
                ? (editingTemplate ? 'Updating Template...' : 'Creating Template...') 
                : (editingTemplate ? 'Update Template' : 'Create Template')
              }
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
   
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      {/* Feedback Message */}
      {feedback && (
        <div className="fixed top-4 right-4 bg-green-50 border border-green-200 text-green-600 px-4 py-2 rounded-md shadow-md z-50">
          {feedback}
        </div>
      )}

      {/* Render Current View */}
      {currentView === 'list' ? <TemplateList /> : <TemplateForm />}
    </div>
   
     
  );
};

export default TemplateManagement;