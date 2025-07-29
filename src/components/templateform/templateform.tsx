'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Form Data:', formData);
    // send formData to backend if needed
  };

  const FormField = ({ field }: { field: FieldConfig }) => (
    <div>
      <Label htmlFor={field.name}>{field.label}</Label>
      {field.type === 'textarea' ? (
        <Textarea
          name={field.name}
          value={formData[field.name] || ''}
          onChange={handleChange}
        
        />
      ) : (
        <Input
          name={field.name}
          value={formData[field.name] || ''}
          onChange={handleChange}
          type={field.type}
        />
      )}
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto mt-10 px-4">
      <Card className="shadow-md">
        <CardContent className="p-6 space-y-5">
          <h2 className="text-2xl font-semibold text-gray-800">Create Campaign Template</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            {fields.map((field) => (
              <FormField key={field.name} field={field} />
            ))}
            <Button type="submit" className="w-full">Save Template</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default TemplateForm;
