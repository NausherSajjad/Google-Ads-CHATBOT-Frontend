'use client';

import React, { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import Sidebar from "@/components/Sidebar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";


// Character limits aligned to common Google Ads patterns
const LIMITS = {
  templateName: 64,
  adgroupName: 255,
  headlinePer: 30,
  descriptionPer: 90,
  keywordsPer: 80,
  negativeKeywordsPer: 80,
  finalUrl: 2048,
};

const  TemplateForm=() =>{
  const [formData, setFormData] = useState<Record<string, string>>({
    Template_name: '',
    Campaign_type: 'SEARCH',
    Objective: 'SALES',
    Adgroup_name: '',
    Keywords: '',
    Negative_keywords: '',
    Final_urls: '',
    Ad_headlines: '',
    Ad_descriptions: '',
    Budget: '',
    Target_location: '',
  });
   const [sidebarOpen, setSidebarOpen] = useState(true);
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setFieldErrors(prev => ({ ...prev, [name]: validateSingle(name, value) }));
  };

  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const splitComma = (val: string) =>
    val.split(',').map(v => v.trim()).filter(Boolean);

  const validateSingle = (name: string, value: string): string => {
    if (name === 'Template_name') {
      if (!value) return 'Template name is required';
      if (value.length > LIMITS.templateName) return `Max ${LIMITS.templateName} characters`;
    }
    if (name === 'Adgroup_name') {
      if (!value) return 'Ad group name is required';
      if (value.length > LIMITS.adgroupName) return `Max ${LIMITS.adgroupName} characters`;
    }
    if (name === 'Final_urls') {
      if (!value) return 'Final URL is required';
      if (value.length > LIMITS.finalUrl) return `Max ${LIMITS.finalUrl} characters`;
      try { new URL(value); } catch { return 'Enter a valid URL'; }
    }
    if (name === 'Ad_headlines') {
      const items = splitComma(value);
      if (items.length === 0) return 'At least 1 headline required';
      const tooLong = items.find(h => h.length > LIMITS.headlinePer);
      if (tooLong) return `Each headline max ${LIMITS.headlinePer} characters`;
    }
    if (name === 'Ad_descriptions') {
      const items = splitComma(value);
      if (items.length === 0) return 'At least 1 description required';
      const tooLong = items.find(d => d.length > LIMITS.descriptionPer);
      if (tooLong) return `Each description max ${LIMITS.descriptionPer} characters`;
    }
    if (name === 'Keywords' && value) {
      const items = splitComma(value);
      const tooLong = items.find(k => k.length > LIMITS.keywordsPer);
      if (tooLong) return `Each keyword max ${LIMITS.keywordsPer} characters`;
    }
    if (name === 'Negative_keywords' && value) {
      const items = splitComma(value);
      const tooLong = items.find(k => k.length > LIMITS.negativeKeywordsPer);
      if (tooLong) return `Each negative keyword max ${LIMITS.negativeKeywordsPer} characters`;
    }
    if (name === 'Budget' && value) {
      const num = Number(value);
      if (Number.isNaN(num) || num < 0) return 'Enter a valid non-negative number';
    }
    if (name === 'Target_location' && value) {
      // no strict validation; allow comma-separated regions
      if (value.length > 2000) return 'Keep locations under 2000 characters';
    }
    return '';
  };

  const validateAll = (): boolean => {
    const errs: Record<string, string> = {};
    Object.entries(formData).forEach(([k, v]) => {
      const m = validateSingle(k, v || '');
      if (m) errs[k] = m;
    });
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!validateAll()) {
      setMessageType('error');
      setMessage('Please fix the errors highlighted below.');
      return;
    }
    try {
      setSubmitting(true);
      const user = JSON.parse(localStorage.getItem('googleUser') || '{}');
      const BASE_URL = 'http://127.0.0.1:8000';
      const mccId = localStorage.getItem('selectedCustomer') || '';
      const customerId = localStorage.getItem('selectedSubAccount') || '';
      const payload = {
        Template_name: (formData['Template_name'] || '').trim(),
        Campaign_type: (formData['Campaign_type'] || 'SEARCH').toUpperCase(),
        Objective: (formData['Objective'] || 'SALES').toUpperCase(),
        Adgroup_name: (formData['Adgroup_name'] || '').trim(),
        Keywords: (formData['Keywords'] || '').trim(),
        Negative_keywords: (formData['Negative_keywords'] || '').trim(),
        Final_urls: (formData['Final_urls'] || '').trim(),
        Ad_headlines: (formData['Ad_headlines'] || '').trim(),
        Ad_descriptions: (formData['Ad_descriptions'] || '').trim(),
        user_id: user?.user_id || '',
        ...(formData['Budget'] ? { Budget: Number(formData['Budget']) } : {}),
        ...(formData['Target_location'] ? { Target_location: formData['Target_location'].trim() } : {}),
      };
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
      setFormData({
        Template_name: '',
        Campaign_type: 'SEARCH',
        Objective: 'SALES',
        Adgroup_name: '',
        Keywords: '',
        Negative_keywords: '',
        Final_urls: '',
        Ad_headlines: '',
        Ad_descriptions: '',
        Budget: '',
        Target_location: '',
      });
      setFieldErrors({});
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

  const headlineLongest = useMemo(() => Math.max(0, ...splitComma(formData.Ad_headlines || '').map(h => h.length), 0), [formData.Ad_headlines]);
  const descriptionLongest = useMemo(() => Math.max(0, ...splitComma(formData.Ad_descriptions || '').map(h => h.length), 0), [formData.Ad_descriptions]);
  const keywordsLongest = useMemo(() => Math.max(0, ...splitComma(formData.Keywords || '').map(h => h.length), 0), [formData.Keywords]);
  const negativeKeywordsLongest = useMemo(() => Math.max(0, ...splitComma(formData.Negative_keywords || '').map(h => h.length), 0), [formData.Negative_keywords]);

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
                <div>
                  <Label htmlFor="Template_name" className="text-sm sm:text-base text-gray-800">Template Name</Label>
                  <Input
                    id="Template_name"
                    name="Template_name"
                    value={formData.Template_name}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Template_name ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Template_name ? 'text-red-600' : 'text-gray-500'}`}>
                    {`${formData.Template_name.length}/${LIMITS.templateName}`} {fieldErrors.Template_name && `• ${fieldErrors.Template_name}`}
                  </div>
                </div>

                <div>
                  <Label htmlFor="Campaign_type" className="text-sm sm:text-base text-gray-800">Campaign Type</Label>
                  <Select
                    value={formData.Campaign_type}
                    onValueChange={(v) => handleChange({ target: { name: 'Campaign_type', value: v } } as any)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SEARCH">Search</SelectItem>
                      <SelectItem value="DISPLAY">Display</SelectItem>
                      <SelectItem value="VIDEO">Video</SelectItem>
                      <SelectItem value="PERFORMANCE_MAX">Performance Max</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="Objective" className="text-sm sm:text-base text-gray-800">Objective</Label>
                  <Select
                    value={formData.Objective}
                    onValueChange={(v) => handleChange({ target: { name: 'Objective', value: v } } as any)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select objective" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SALES">Sales</SelectItem>
                      <SelectItem value="LEADS">Leads</SelectItem>
                      <SelectItem value="WEBSITE_TRAFFIC">Website Traffic</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="Budget" className="text-sm sm:text-base text-gray-800">Budget <span className='text-[12px]'>(optional)</span> </Label>
                  <Input
                    id="Budget"
                    name="Budget"
                    type="number"
                    value={formData.Budget}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Budget ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Budget ? 'text-red-600' : 'text-gray-500'}`}>
                    {fieldErrors.Budget || 'Enter daily budget in your currency'}
                  </div>
                </div>

                {/* <div>
                  <Label htmlFor="Target_location" className="text-sm sm:text-base text-gray-800">Target Location(s) (optional)</Label>
                  <Textarea
                    id="Target_location"
                    name="Target_location"
                    value={formData.Target_location}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Target_location ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                    placeholder="e.g., United States, Canada"
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Target_location ? 'text-red-600' : 'text-gray-500'}`}>
                    {fieldErrors.Target_location || 'Comma-separated list of countries/regions'}
                  </div>
                </div> */}

                <div>
                  <Label htmlFor="Adgroup_name" className="text-sm sm:text-base text-gray-800">Ad Group Name</Label>
                  <Input
                    id="Adgroup_name"
                    name="Adgroup_name"
                    value={formData.Adgroup_name}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Adgroup_name ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Adgroup_name ? 'text-red-600' : 'text-gray-500'}`}>
                    {`${formData.Adgroup_name.length}/${LIMITS.adgroupName}`} {fieldErrors.Adgroup_name && `• ${fieldErrors.Adgroup_name}`}
                  </div>
                </div>

                <div>
                  <Label htmlFor="Keywords" className="text-sm sm:text-base text-gray-800">Keywords <span className='text-[12px]'>(comma-separated)</span></Label>
                  <Textarea
                    id="Keywords"
                    name="Keywords"
                    value={formData.Keywords}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Keywords ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Keywords ? 'text-red-600' : 'text-gray-500'}`}>
                    {`Longest keyword: ${keywordsLongest}/${LIMITS.keywordsPer}`} {fieldErrors.Keywords && `• ${fieldErrors.Keywords}`}
                  </div>
                </div>

                <div>
                  <Label htmlFor="Negative_keywords" className="text-sm sm:text-base text-gray-800">Negative Keywords <span className='text-[12px]'>(comma-separated)</span></Label>
                  <Textarea
                    id="Negative_keywords"
                    name="Negative_keywords"
                    value={formData.Negative_keywords}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Negative_keywords ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Negative_keywords ? 'text-red-600' : 'text-gray-500'}`}>
                    {`Longest keyword: ${negativeKeywordsLongest}/${LIMITS.negativeKeywordsPer}`} {fieldErrors.Negative_keywords && `• ${fieldErrors.Negative_keywords}`}
                  </div>
                </div>

                <div>
                  <Label htmlFor="Final_urls" className="text-sm sm:text-base text-gray-800">Final URL</Label>
                  <Input
                    id="Final_urls"
                    name="Final_urls"
                    value={formData.Final_urls}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Final_urls ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Final_urls ? 'text-red-600' : 'text-gray-500'}`}>
                    {`${formData.Final_urls.length}/${LIMITS.finalUrl}`} {fieldErrors.Final_urls && `• ${fieldErrors.Final_urls}`}
                  </div>
                </div>

                <div>
                  <Label htmlFor="Ad_headlines" className="text-sm sm:text-base text-gray-800">Ad Headlines <span className='text-[12px]'>(comma-separated)</span></Label>
                  <Textarea
                    id="Ad_headlines"
                    name="Ad_headlines"
                    value={formData.Ad_headlines}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Ad_headlines ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Ad_headlines ? 'text-red-600' : 'text-gray-500'}`}>
                    {`Longest headline: ${headlineLongest}/${LIMITS.headlinePer}`} {fieldErrors.Ad_headlines && `• ${fieldErrors.Ad_headlines}`}
                  </div>
                </div>

                <div>
                  <Label htmlFor="Ad_descriptions" className="text-sm sm:text-base text-gray-800">Ad Descriptions <span className='text-[12px]'>(comma-separated)</span></Label>
                  <Textarea
                    id="Ad_descriptions"
                    name="Ad_descriptions"
                    value={formData.Ad_descriptions}
                    onChange={handleChange}
                    className={`bg-white text-gray-800 text-sm sm:text-base ${fieldErrors.Ad_descriptions ? 'border-red-400 focus-visible:ring-red-500' : 'border-gray-200'}`}
                  />
                  <div className={`mt-1 text-xs ${fieldErrors.Ad_descriptions ? 'text-red-600' : 'text-gray-500'}`}>
                    {`Longest description: ${descriptionLongest}/${LIMITS.descriptionPer}`} {fieldErrors.Ad_descriptions && `• ${fieldErrors.Ad_descriptions}`}
                  </div>
                </div>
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