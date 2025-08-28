'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import Sidebar from "@/components/Sidebar"
// direct API integration without using lib/api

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
              // Include which fields failed validation (Pydantic 422)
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

    <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-54' : 'md:ml-0'}`}>
      <div className="flex justify-center items-start min-h-screen pt-10 px-4">
        <div className="w-full max-w-2xl">
          <Card className="shadow-md bg-white border-white">
            <CardContent className="p-6 space-y-5 bg-white">
              <h2 className="text-2xl font-semibold text-gray-800">Create Campaign Template</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                {fields.map((field) => (
                  <div key={field.name}>
                    <Label htmlFor={field.name} className="text-gray-800">{field.label}</Label>
                    {field.type === 'textarea' ? (
                      <Textarea
                        id={field.name}
                        name={field.name}
                        value={formData[field.name] || ''}
                        onChange={handleChange}
                        required
                        className="bg-white border-gray-200 text-gray-800"
                      />
                    ) : (
                      <Input
                        id={field.name}
                        name={field.name}
                        value={formData[field.name] || ''}
                        onChange={handleChange}
                        type={field.type}
                        required
                        className="bg-white border-gray-200 text-gray-800"
                      />
                    )}
                  </div>
                ))}
                <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={submitting}>
                  {submitting ? 'Saving...' : 'Save Template'}
                </Button>
              </form>
              {message && (
                <div className={`text-center text-sm mt-2 p-3 rounded-md ${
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