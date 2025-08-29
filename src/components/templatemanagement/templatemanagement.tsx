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
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedSubAccount, setSelectedSubAccount] = useState("");

  const fetchTemplates = async () => {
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
      setFeedbackType('error');
    } finally {
      setLoading(false);
    }
  };

  // Safe localStorage access after component mounts
  useEffect(() => {
    setSelectedCustomer(localStorage.getItem('selectedCustomer') || '');
    setSelectedSubAccount(localStorage.getItem('selectedSubAccount') || '');
  }, []);

  // Fetch templates when customer/subaccount is available
  useEffect(() => {
    const hasIds = Boolean(selectedCustomer && selectedSubAccount);
    setIdsAvailable(hasIds);
    if (hasIds) {
      fetchTemplates().finally(() => setInitialLoading(false));
    } else {
      setInitialLoading(false);
    }
  }, [selectedCustomer, selectedSubAccount]);

  // Handle storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      setSelectedCustomer(localStorage.getItem('selectedCustomer') || '');
      setSelectedSubAccount(localStorage.getItem('selectedSubAccount') || '');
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

  const handleDelete = async (templateId: string, templateName: string) => {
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
    setCurrentView('form');
  };

  const handleFormSubmit = async () => {
    setLoading(true);
    setFeedback(null);

    try {
      if (editingTemplate) {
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
          fetchTemplates();
        } else {
          const errText = await response.text();
          throw new Error(errText || 'Failed to update template');
        }
      } else {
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

  const TemplateList = (
<div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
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

    <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-16"}`}>
        <div className="flex justify-center items-start min-h-screen pt-10 px-4">
          <div className="w-full max-w-7xl">
            <Card className="shadow-md bg-white/80 backdrop-blur-sm border-0">
              <CardContent className="p-6 space-y-5">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">Google Ads Templates</h2>
                    <p className="text-gray-600 mt-1">Manage your campaign templates</p>
                  </div>
                  <Link href="/template">
                    <Button className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white">
                      <Plus size={16} />
                      Create New Template
                    </Button>
                  </Link>
                </div>

                {loading && (
                  <div className="text-center py-8 text-gray-500">
                    <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                    Loading templates...
                  </div>
                )}

                {!loading && templates.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    No Google Ads templates found. Create your first template to get started!
                  </div>
                )}

                {/* Templates Grid */}
                {!loading && templates.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
                    {templates.map((template) => (
                      <Card key={template.id} className="border-0 shadow-sm hover:shadow-lg transition-all duration-200 bg-white/80 backdrop-blur-sm">
                        <CardContent className="p-6">
                          <div className="space-y-4">
                            <div>
                              <h3 className="font-semibold text-lg text-gray-900">{template.name}</h3>
                              <p className="text-sm text-gray-600 mt-1 line-clamp-2">{template.description}</p>
                            </div>
                            
                            <div className="space-y-3 text-sm">
                              <div>
                                <span className="font-medium text-gray-700">Budget:</span>
                                <span className="text-gray-900 ml-2">${template.defaultBudget}</span>
                              </div>
                              <div>
                                <div className="font-medium text-gray-700 mb-1">Locations:</div>
                                <div className="text-gray-900 text-xs leading-relaxed break-words">{template.defaultLocations}</div>
                              </div>
                              <div>
                                <div className="font-medium text-gray-700 mb-1">Objective:</div>
                                <div className="text-gray-900 text-xs leading-relaxed break-words">{template.defaultObjective || 'Not specified'}</div>
                              </div>
                            </div>

                            <div className="flex gap-2 pt-3 border-t border-gray-100">
                              <Button
                                onClick={() => handleEdit(template)}
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-1 flex-1 border-gray-200 text-gray-700 hover:bg-gray-50"
                              >
                                <Edit size={14} />
                                Edit
                              </Button>
                              <Button
                                onClick={() => handleDelete(template.id, template.name)}
                                variant="outline"
                                size="sm"
                                className="flex items-center gap-1 flex-1 text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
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
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
);


const TemplateForm = (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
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

     <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? "ml-64" : "ml-16"}`}>
        <div className="flex justify-center items-start min-h-screen pt-10 px-4">
          <div className="w-full max-w-2xl">
            <Card className="shadow-md bg-white/80 backdrop-blur-sm border-0">
              <CardContent className="p-6 space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-3xl font-bold text-gray-900">
                      {editingTemplate ? 'Edit Template' : 'Create New Template'}
                    </h2>
                    <p className="text-gray-600 mt-1">
                      {editingTemplate ? 'Update your campaign template' : 'Create a new Google Ads campaign template'}
                    </p>
                  </div>
                  <Button 
                    onClick={() => setCurrentView('list')} 
                    variant="outline"
                    className="border-gray-200 text-gray-700 hover:bg-gray-50"
                  >
                    Back to Templates
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {/* Template Name */}
                  <div>
                    <Label htmlFor="name" className="text-gray-800 font-medium">Template Name</Label>
                    <Input
                      id="name"
                      type="text"
                      value={formData.name}
                      // onChange={(e) => handleInputChange('name', e.target.value)}
                       onChange={(e: React.ChangeEvent<HTMLInputElement>) => 
    setFormData(prev => ({ ...prev, name: e.target.value }))
  }
                      placeholder="e.g. Search Campaign - Electronics Store"
                      required
                      className="mt-1 border-gray-200 focus:border-blue-400 focus:ring-blue-400"
                    />
                  </div>

                  {/* Description */}
                  <div>
                    <Label htmlFor="description" className="text-gray-800 font-medium">Template Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="e.g. Google Ads search campaign for electronics and gadgets"
                      rows={3}
                      className="mt-1 border-gray-200 focus:border-blue-400 focus:ring-blue-400"
                    />
                  </div>

                  {/* Default Budget */}
                  <div>
                    <Label htmlFor="defaultBudget" className="text-gray-800 font-medium">Default Budget (USD)</Label>
                    <Input
                      id="defaultBudget"
                      type="number"
                      value={formData.defaultBudget}
                      onChange={(e) => handleInputChange('defaultBudget', e.target.value)}
                      placeholder="e.g. 1000"
                      className="mt-1 border-gray-200 focus:border-blue-400 focus:ring-blue-400"
                    />
                  </div>

                  {/* Default Locations */}
                  <div>
                    <Label htmlFor="defaultLocations" className="text-gray-800 font-medium">Default Target Locations</Label>
                    <Textarea
                      id="defaultLocations"
                      value={formData.defaultLocations}
                      onChange={(e) => handleInputChange('defaultLocations', e.target.value)}
                      placeholder="e.g. United States, Canada, United Kingdom"
                      rows={2}
                      className="mt-1 border-gray-200 focus:border-blue-400 focus:ring-blue-400"
                    />
                  </div>

                  {/* Default Objective */}
                  <div>
                    <Label htmlFor="defaultObjective" className="text-gray-800 font-medium">Default Campaign Objective (Optional)</Label>
                    <select
                      id="defaultObjective"
                      value={formData.defaultObjective}
                      onChange={(e) => handleInputChange('defaultObjective', e.target.value)}
                      className="mt-1 flex h-10 w-full rounded-md border border-gray-200 bg-white px-3 py-2 text-sm text-gray-800 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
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
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white"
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
        </div>
      </div>
    </div>
);
  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading templates...</p>
        </div>
      </div>
    );
  }
  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading templates...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Feedback Message */}
      {feedback && (
        <div className={`fixed top-4 left-1/2 -translate-x-1/2 px-6 py-3 rounded-md shadow-lg z-50 border ${
          feedbackType === 'success' 
            ? 'bg-green-50 border-green-200 text-green-700' 
            : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {feedback}
        </div>
      )}

      {/* Render Current View */}
      {currentView === 'list' ? TemplateList : TemplateForm}
    </>
  );
};

export default TemplateManagement;