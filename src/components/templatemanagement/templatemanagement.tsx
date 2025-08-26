"use client";
import React, { useState } from "react";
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
  // createdBy: string;
  createdAt: string;
}

// Mock data for Google Ads templates
const mockTemplates: Template[] = [
  {
    id: '1',
    name: 'Search Campaign - Electronics',
    description: 'Google Ads search campaign for electronics products',
    defaultBudget: '1000',
    defaultLocations: 'United States, Canada',
    defaultObjective: 'conversions',
    // createdBy: 'John Smith',
    createdAt: '2025-01-15'
  },
  {
    id: '2',
    name: 'Display Campaign - Fashion',
    description: 'Google Ads display campaign for fashion brands',
    defaultBudget: '750',
    defaultLocations: 'United Kingdom, Australia',
    defaultObjective: 'traffic',
    // createdBy: 'Sarah Johnson',
    createdAt: '2025-01-20'
  },
  {
    id: '3',
    name: 'Shopping Campaign - Home Decor',
    description: 'Google Shopping ads for home decoration items',
    defaultBudget: '500',
    defaultLocations: 'Germany, France, Italy',
    defaultObjective: 'conversions',
    // createdBy: 'Mike Wilson',
    createdAt: '2025-01-25'
  },
 
];

const TemplateManagement = () => {
  const [templates, setTemplates] = useState<Template[]>(mockTemplates);
  const [currentView, setCurrentView] = useState<'list' | 'form'>('list');
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<null | string>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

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
          // createdBy: 'Current User',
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
                          <div><span className="font-medium">Created on:</span> {template.createdAt}</div>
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
                            onClick={() => handleDelete(template.id)}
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

  return (
    <div className="min-h-screen bg-white py-8">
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