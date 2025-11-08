"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface SmsTemplate {
  id: string;
  name: string;
  category: string;
  content: string;
  variables: string[];
}

interface SmsQuickResponseProps {
  onSelect: (template: SmsTemplate) => void;
  category?: string;
}

export function SmsQuickResponse({ onSelect, category }: SmsQuickResponseProps) {
  const [templates, setTemplates] = useState<SmsTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, [category]);

  async function fetchTemplates() {
    try {
      const url = category ? `/api/sms-templates?category=${category}` : "/api/sms-templates";
      const res = await fetch(url);
      const data = await res.json();
      setTemplates(data);
    } catch (error) {
      console.error("Failed to fetch SMS templates:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSelect(template: SmsTemplate) {
    // Track usage
    await fetch(`/api/sms-templates/${template.id}/use`, { method: "POST" });
    onSelect(template);
  }

  if (loading) {
    return <div className="text-sm text-gray-500">Loading templates...</div>;
  }

  const categories = [...new Set(templates.map((t) => t.category))];

  return (
    <div className="space-y-4">
      <div className="text-sm font-medium text-gray-700">Quick Responses</div>

      {categories.map((cat) => {
        const categoryTemplates = templates.filter((t) => t.category === cat);
        return (
          <div key={cat}>
            <div className="text-xs font-medium text-gray-500 mb-2 uppercase">{cat}</div>
            <div className="space-y-2">
              {categoryTemplates.map((template) => (
                <Card
                  key={template.id}
                  className="p-3 cursor-pointer hover:bg-gray-50 transition-colors"
                  onClick={() => handleSelect(template)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="text-sm font-medium mb-1">{template.name}</div>
                      <div className="text-xs text-gray-600 line-clamp-2">{template.content}</div>
                      {template.variables && template.variables.length > 0 && (
                        <div className="flex gap-1 mt-2 flex-wrap">
                          {template.variables.map((v) => (
                            <span
                              key={v}
                              className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded"
                            >
                              {v}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <Button size="sm" variant="ghost">
                      Use
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        );
      })}

      {templates.length === 0 && (
        <div className="text-center py-8 text-gray-500">No templates found</div>
      )}
    </div>
  );
}
