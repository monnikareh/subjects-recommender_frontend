'use client';

import { useState, useEffect } from 'react';
import { RoleTemplate } from '@/types/t-shape';
import {Grid, Target, UnfoldHorizontal} from "lucide-react";

interface TemplateSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onTemplateSelect: (template: RoleTemplate) => void;
}

export default function TemplateSelector({ isOpen, onClose, onTemplateSelect }: TemplateSelectorProps) {
  const [templates, setTemplates] = useState<RoleTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchTemplates();
    }
  }, [isOpen]);

  const fetchTemplates = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/roles');
      const data = await response.json();
      
      if (data.success && data.templates) {
        setTemplates(data.templates);
      } else {
        setError(data.error || 'Failed to fetch templates');
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
      setError('Failed to fetch templates');
    } finally {
      setIsLoading(false);
    }
  };

  const handleTemplateSelect = (template: RoleTemplate) => {
    onTemplateSelect(template);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b flex-shrink-0">
                <h2 className="text-2xl text-gray-900 font-muni font-bold">Select a Role Template</h2>
                <button
                    onClick={onClose}
                    className="text-gray-400 hover:text-gray-600 text-2xl"
                >
                    ×
                </button>
            </div>

        <div className="p-6 overflow-y-auto flex-1">
            {isLoading && (
                <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                    <span className="ml-3 text-gray-600">Loading templates...</span>
                </div>
            )}

        {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <div className="flex items-center">
                    <div className="text-red-600 text-sm">
                        <strong>Error:</strong> {error}
                    </div>
                </div>
                <button
                    onClick={fetchTemplates}
                    className="mt-2 text-sm text-red-600 hover:text-red-800 underline"
                >
                    Try again
                </button>
            </div>
        )}

        {!isLoading && !error && templates.length === 0 && (
            <div className="text-center py-8 text-gray-500">
                No templates available
            </div>
        )}

        {!isLoading && !error && templates.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {templates.map((template, index) => (
                    <div
                        key={index}
                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all cursor-pointer"
                        onClick={() => handleTemplateSelect(template)}
                    >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg text-gray-900 capitalize font-muni font-bold">
                      {template.role}
                    </h3>
                    <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      Select →
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                        <h4 className="flex items-center text-sm text-amber-700 mb-2 font-muni font-bold gap-1">
                            <Target className="w-4 h-4" />
                            Depth Categories ({template.depth_categories.length})
                        </h4>
                      <div className="space-y-1">
                        {template.depth_categories.slice(0, 3).map((category, catIndex) => (
                          <div key={catIndex} className="text-xs bg-amber-50 text-amber-800 px-2 py-1 rounded">
                            <div className="font-medium">{category.name}</div>
                            <div className="text-amber-600 truncate">{category.description}</div>
                          </div>
                        ))}
                        {template.depth_categories.length > 3 && (
                          <div className="text-xs text-amber-600">
                            +{template.depth_categories.length - 3} more...
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                        <h4 className="flex items-center text-sm text-blue-700 mb-2 font-muni font-bold gap-1">
                            <UnfoldHorizontal className="w-4 h-4" />
                            Breadth Categories ({template.breadth_categories.length})
                        </h4>
                      <div className="space-y-1">
                        {template.breadth_categories.slice(0, 3).map((category, catIndex) => (
                          <div key={catIndex} className="text-xs bg-blue-50 text-blue-800 px-2 py-1 rounded">
                            <div className="font-medium">{category.name}</div>
                            <div className="text-blue-600 truncate">{category.description}</div>
                          </div>
                        ))}
                        {template.breadth_categories.length > 3 && (
                          <div className="text-xs text-blue-600">
                            +{template.breadth_categories.length - 3} more...
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t bg-gray-50 flex-shrink-0 p-6 flex justify-end">
            <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg transition-colors"
            >
                Cancel
            </button>
        </div>
      </div>
    </div>
  );
}







