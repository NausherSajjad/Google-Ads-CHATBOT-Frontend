'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import Sidebar from "@/components/Sidebar"
import { saveTemplate } from '@/utils/api';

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    try {
      setSubmitting(true);
      const user = JSON.parse(localStorage.getItem('googleUser') || '{}');
      const payload = {
        template_name: formData['templateName'] || '',
        Budget: Number(formData['budget'] || 0),
        Target_location: formData['location'] || '',
        keywords: formData['keywords'] || '',
        Ad_headline: formData['headline'] || '',
        Ad_description: formData['description'] || '',
        user_id: user?.user_id || '',
      };
      const res = await saveTemplate(payload);
      setMessage(res.message || 'Template saved successfully');
    } catch (err: any) {
      setMessage(err?.message || 'Failed to save template');
    } finally {
      setSubmitting(false);
    }
  };

  // Render fields inline to prevent re-mounts that can steal focus

 return (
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

    {/* <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-64' : 'md:ml-0'}`}>
      <div className=" mx-auto mt-10 px-4"> */}
      <div className={`flex-1 transition-all duration-300 ${sidebarOpen ? 'md:ml-54' : 'md:ml-0'}`}>
  <div className="flex justify-center items-start min-h-screen pt-10 px-4">
    <div className="w-full max-w-2xl">
        <Card className="shadow-md">
        <CardContent className="p-6 space-y-5">
          <h2 className="text-2xl font-semibold text-gray-800">Create Campaign Template</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map((field) => (
              <div key={field.name}>
                <Label htmlFor={field.name}>{field.label}</Label>
                {field.type === 'textarea' ? (
                  <Textarea
                    id={field.name}
                    name={field.name}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                  />
                ) : (
                  <Input
                    id={field.name}
                    name={field.name}
                    value={formData[field.name] || ''}
                    onChange={handleChange}
                    type={field.type}
                  />
                )}
              </div>
            ))}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Template'}
            </Button>
          </form>
          {message && (
            <div className="text-center text-sm mt-2">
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
