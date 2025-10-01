'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import Sidebar from "@/components/Sidebar"


type FieldType = 'text' | 'number' | 'textarea';

interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
}

const fields: FieldConfig[] = [
  { name: 'templateName', label: 'Template Name', type: 'text' },
  { name: 'budget', label: 'Budget (USD)',  type: 'number' },
  { name: 'location', label: 'Target Location',  type: 'text' },
  { name: 'keywords', label: 'Keywords (comma-separated)', type: 'text' },
  { name: 'headline', label: 'Ad Headline', type: 'text' },
  { name: 'description', label: 'Ad Description', type: 'textarea' },
];

const  TemplateForm=() =>{
  const [formData, setFormData] = useState<Record<string, string>>({});
   const [sidebarOpen, setSidebarOpen] = useState(true);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      setSubmitting(true);
      const user = JSON.parse(localStorage.getItem('googleUser') || '{}');
      const BASE_URL = 'http://127.0.0.1:8000';
      const mccId = localStorage.getItem('selectedCustomer') || '';
      const customerId = localStorage.getItem('selectedSubAccount') || '';
      const payload = {
        Template_name: formData['templateName'] || '', 
        Budget: Number(formData['budget'] || 0),
        Target_location: formData['location'] || '',
        keywords: formData['keywords'] || '',
        Ad_headline: formData['headline'] || '',
        Ad_description: formData['description'] || '',
        user_id: user?.user_id || '',
      };
      // basic validation: non-empty name; do not block by client cache (backend enforces uniqueness)
      const usedTemplates: string[] = [];
      if (!payload.Template_name) {
        setMessageType('error');
        setMessage('Template name is required');
        return;
      }
      // allow same name after backend delete (no client-side block)
      if (!mccId || !customerId) {
        setMessageType('error');
        setMessage('Please select MCC and Customer account from the sidebar first.');
        return;
      }
      const url = `${BASE_URL}/campaign/save-template?customer_id=${encodeURIComponent(customerId)}&mcc_id=${encodeURIComponent(mccId)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errText = await res.text();
        let msg = 'Failed to save template';
        try {
          const data = JSON.parse(errText);
          if (data.detail) {
            if (typeof data.detail === 'string') {
              msg = data.detail;
            } else if (Array.isArray(data.detail)) {
              msg = data.detail
                .map((d: any) => {
                  const path = Array.isArray(d.loc) ? d.loc.filter((p:any)=>p!== 'body').join('.') : '';
                  return path ? `${path}: ${d.msg}` : (d.msg || '');
                })
                .filter(Boolean)
                .join(', ');
            }
          }
          if (data.message) msg = data.message;
        } catch {}
        // If backend indicates duplicate name, show the exact message
        if (/already exists/i.test(msg)) {
          msg = 'Template name already exists. Please enter a new name.';
        }
        setMessageType('error');
        setMessage(msg);
        return;
      }
      const data = await res.json();
      setMessage(data.message || 'Template saved successfully');
      setMessageType('success');
      // Clear form on success
      setFormData({});
      // do not cache used template names to avoid blocking re-creation after delete
    } catch (err: any) {
      console.error('Save template error:', err);
      // Better error parsing
      let errorMessage = 'Failed to save template';
      errorMessage = err?.message || errorMessage;
      setMessage(errorMessage);
      setMessageType('error');
    } finally {
      setSubmitting(false);
    }
  };

  // Render fields inline to prevent re-mounts that can steal focus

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

<div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-64' : 'md:ml-16'} ml-0`}>
      
{!sidebarOpen && (
  <button
    onClick={() => setSidebarOpen(true)}
    className="fixed top-4 left-4 z-30 p-2 bg-blue-600 text-white rounded-md shadow-lg hover:bg-blue-700 transition-colors"
    aria-label="Open sidebar"
  >
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  </button>
)}
    <div className="flex justify-center items-center min-h-screen py-4 sm:py-6 md:py-8 lg:py-10 px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="w-full max-w-xs sm:max-w-md md:max-w-lg lg:max-w-2xl">
          <Card className="shadow-md bg-white border-white">
          <CardContent className="p-4 sm:p-5 md:p-6 space-y-4 sm:space-y-5 bg-white">
           <h2 className="text-xl sm:text-2xl font-semibold text-gray-800">Create Campaign Template</h2>
             <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
                {fields.map((field) => (
                  <div key={field.name}>
                  <Label htmlFor={field.name} className="text-sm sm:text-base text-gray-800">{field.label}</Label>
                    {field.type === 'textarea' ? (
                      <Textarea
                        id={field.name}
                        name={field.name}
                        value={formData[field.name] || ''}
                        onChange={handleChange}
                        required
                     className="bg-white border-gray-200 text-gray-800 text-sm sm:text-base"
                      />
                    ) : (
                      <Input
                        id={field.name}
                        name={field.name}
                        value={formData[field.name] || ''}
                        onChange={handleChange}
                        type={field.type}
                        required
                        // className="bg-white border-gray-200 text-gray-800"
                        className="bg-white border-gray-200 text-gray-800 text-sm sm:text-base"
                      />
                    )}
                  </div>
                ))}
           <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-sm sm:text-base py-2 sm:py-2.5" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Template'}
                </Button>
              </form>
              {message && (
                <div className={`text-center mt-3 sm:mt-4 text-xs sm:text-sm font-medium p-2.5 sm:p-3 rounded-md  ${
                  messageType === 'success' 
                    ? 'bg-green-100 text-green-800 border border-green-200' 
                    : 'bg-red-100 text-red-800 border border-red-200'
                }`}>
                  {message}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  </div>
 );
}

export default TemplateForm;