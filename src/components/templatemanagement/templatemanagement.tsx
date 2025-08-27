"use client";
import React, { useState, useEffect } from "react";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Edit, Trash2, Plus } from 'lucide-react';
import Sidebar from "@/components/Sidebar"
import Link from "next/link"
// Template interface
interface Template {
  id: string;
  name: string;
  description: string;
  defaultBudget: string;
  defaultLocations: string;
  defaultObjective: string;
  
  keywords?: string;
  adHeadline?: string;
}

const TemplateManagement = () => {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [currentView, setCurrentView] = useState<'list' | 'form'>('list');
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<null | string>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error'>('success');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [idsAvailable, setIdsAvailable] = useState<boolean>(false);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);

  const fetchTemplates = async () => {
  const userInfo = JSON.parse(localStorage.getItem('googleUser') || '{}');
  const selectedCustomer = localStorage.getItem('selectedCustomer');
  const selectedSubAccount = localStorage.getItem('selectedSubAccount');

  if (!selectedCustomer || !selectedSubAccount) {
    console.log('No customer/sub-account selected');
    return;
  }

  setLoading(true);
  try {
    const response = await fetch(
      `http://127.0.0.1:8000/campaign/list-templates?customer_id=${selectedSubAccount}&mcc_id=${selectedCustomer}`
    );
    const data = await response.json();
    
    // Transform API response to match UI while honoring backend casing
    const transformedTemplates = data.templates?.map((template: any) => ({
      id: template.id,
      name: template.Template_name,
      description: template.Ad_description || 'No description available',
      defaultBudget: (template.Budget ?? 0).toString(),
      defaultLocations: template.Target_location || 'Not specified',
      defaultObjective: template.keywords || ''
    })) || [];
    
    setTemplates(transformedTemplates);
  } catch (error) {
    console.error('Error fetching templates:', error);
    setFeedback('Error loading templates');
  } finally {
    setLoading(false);
  }
};

// Add this useEffect after existing ones
useEffect(() => {
  // Determine if IDs are present; show loader first
  const selectedCustomer = localStorage.getItem('selectedCustomer');
  const selectedSubAccount = localStorage.getItem('selectedSubAccount');
  const hasIds = Boolean(selectedCustomer && selectedSubAccount);
  setIdsAvailable(hasIds);
  if (hasIds) {
    // Trigger fetch; loading state inside list will handle its spinner
    fetchTemplates().finally(() => setInitialLoading(false));
  } else {
    setInitialLoading(false);
  }
}, []);

// Also refetch when account selection changes
useEffect(() => {
  const handleStorageChange = () => {
    fetchTemplates();
  };
  
  window.addEventListener('storage', handleStorageChange);
  return () => window.removeEventListener('storage', handleStorageChange);
}, []);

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
// removed duplicate handleFormSubmit (consolidated below)


const handleDelete = async (templateId: string, templateName: string) => {
  const selectedCustomer = localStorage.getItem('selectedCustomer');
  const selectedSubAccount = localStorage.getItem('selectedSubAccount');

  try {
    const response = await fetch(
      `http://127.0.0.1:8000/campaign/delete_templates/${encodeURIComponent(templateName)}?customer_id=${selectedSubAccount}&mcc_id=${selectedCustomer}`,
      {
        method: 'DELETE'
      }
    );

    if (response.ok) {
    setTemplates(templates.filter(t => t.id !== templateId));
    setFeedback('Template deleted successfully!');
    setFeedbackType('success');
    } else {
      const errText = await response.text();
      throw new Error(errText || 'Failed to delete template');
    }
  } catch (error) {
    console.error('Error deleting template:', error);
    setFeedback('Error deleting template');
    setFeedbackType('error');
  }
  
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

  const selectedCustomer = localStorage.getItem('selectedCustomer');
  const selectedSubAccount = localStorage.getItem('selectedSubAccount');

  try {
    if (editingTemplate) {
      // Edit existing template - PATCH request
      const response = await fetch(
        `http://127.0.0.1:8000/campaign/edit-template/${encodeURIComponent(editingTemplate.name)}?customer_id=${selectedSubAccount}&mcc_id=${selectedCustomer}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            Template_name: formData.name,
            Budget: parseInt(formData.defaultBudget),
            Target_location: formData.defaultLocations,
            keywords: formData.defaultObjective,
            Ad_headline: formData.name,
            Ad_description: formData.description
          })
        }
      );

      if (response.ok) {
        setFeedback('Template updated successfully!');
        setFeedbackType('success');
        fetchTemplates(); // Refresh the list
      } else {
        const errText = await response.text();
        throw new Error(errText || 'Failed to update template');
      }
    } else {
      // Create new template logic (existing code)
        const newTemplate: Template = {
          id: Date.now().toString(),
        ...formData
        };
        setTemplates([...templates, newTemplate]);
        setFeedback('Template created successfully!');
        setFeedbackType('success');
      }
      
      setCurrentView('list');
    } catch (error) {
    console.error('Error:', error);
      setFeedback('Something went wrong. Try again.');
      setFeedbackType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };



const TemplateList = () => (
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
    {loading && (
  <div className="text-center py-8 text-gray-500">
    Loading templates...
  </div>
    )}
    
{!loading && templates.length === 0 && (
  <div className="text-center py-8 text-gray-500">
    No Google Ads templates found. Create your first template to get started!
  </div>
)}
    {/* COPY THE EXACT STRUCTURE FROM YOUR TEMPLATE FORM */}
    <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-54' : 'md:ml-0'}`}>
      <div className="flex justify-center items-start min-h-screen pt-10 px-4">
        <div className="w-full max-w-7xl">
          <Card className="shadow-md bg-white border-white">
            <CardContent className="p-6 space-y-5 bg-white">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-semibold text-gray-800">Google Ads Templates</h2>
                <Link href="/template">
                  <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white">
                    <Plus size={16} />
                    Create New Template
                  </Button>
                </Link>
              </div>

              {/* Templates Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                {templates.map((template) => (
                  <Card key={template.id} className="border border-gray-200 hover:shadow-md transition-shadow bg-white">
                    <CardContent className="p-4 bg-white">
                      <div className="space-y-3">
                        <div>
                          <h3 className="font-semibold text-lg text-gray-800">{template.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                        </div>
                        
                        <div className="space-y-2 text-sm">
                          <div><span className="font-medium">Default Budget:</span> ${template.defaultBudget}</div>
                          <div><span className="font-medium">Target Locations:</span> {template.defaultLocations}</div>
                          <div><span className="font-medium">Campaign Objective:</span> {template.defaultObjective || 'Not specified'}</div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          <Button
                            onClick={() => handleEdit(template)}
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1 border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                          >
                            <Edit size={14} />
                            Edit
                          </Button>
                          <Button
  onClick={() => handleDelete(template.id, template.name)}
                            variant="outline"
                            size="sm"
                            className="flex items-center gap-1 text-red-600 hover:text-red-700 border-red-200 bg-white hover:bg-red-50"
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
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </div>
);
  const TemplateForm = () => (
    <div className="max-w-2xl mx-auto mt-10 px-4">
      <Card className="shadow-md bg-white border-white">
        <CardContent className="p-6 space-y-5 bg-white">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold text-gray-800">
              {editingTemplate ? 'Edit Google Ads Template' : 'Create New Google Ads Template'}
            </h2>
            <Button 
              onClick={() => setCurrentView('list')} 
              variant="outline"
              className="border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            >
              Back to Templates
            </Button>
          </div>
          
          <div className="space-y-4">
            {/* Template Name */}
            <div>
              <Label htmlFor="name" className="text-gray-800">Template Name</Label>
              <Input
                id="name"
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="e.g. Search Campaign - Electronics Store"
                required
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description" className="text-gray-800">Template Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="e.g. Google Ads search campaign for electronics and gadgets"
                rows={2}
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Default Budget */}
            <div>
              <Label htmlFor="defaultBudget" className="text-gray-800">Default Budget (USD)</Label>
              <Input
                id="defaultBudget"
                type="number"
                value={formData.defaultBudget}
                onChange={(e) => handleInputChange('defaultBudget', e.target.value)}
                placeholder="e.g. 1000"
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Default Locations */}
            <div>
              <Label htmlFor="defaultLocations" className="text-gray-800">Default Target Locations</Label>
              <Textarea
                id="defaultLocations"
                value={formData.defaultLocations}
                onChange={(e) => handleInputChange('defaultLocations', e.target.value)}
                placeholder="e.g. United States, Canada, United Kingdom"
                rows={2}
                className="bg-white border-gray-200 text-gray-800"
              />
            </div>

            {/* Default Objective */}
            <div>
              <Label htmlFor="defaultObjective" className="text-gray-800">Default Campaign Objective (Optional)</Label>
              <select
                id="defaultObjective"
                value={formData.defaultObjective}
                onChange={(e) => handleInputChange('defaultObjective', e.target.value)}
                className="flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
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

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white py-8">
      {/* Feedback Message */}
      {feedback && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-md shadow-md z-50 border ${
          feedbackType === 'success' 
            ? 'bg-green-50 border-green-200 text-green-700' 
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {feedback}
        </div>
      )}

      {/* Render Current View */}
      {currentView === 'list' ? <TemplateList /> : <TemplateForm />}
    </div>
   
     
  );
};

export default TemplateManagement;