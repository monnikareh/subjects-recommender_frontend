'use client';

import { useState, useEffect, useRef } from 'react';

interface CategorySelectorProps {
  onCategorySelect: (category: string) => void;
  facultyFilter: string;
  disabled?: boolean;
  onCategoryDragStart?: (category: string) => void;
}

export default function CategorySelector({ onCategorySelect, facultyFilter, disabled = false, onCategoryDragStart }: CategorySelectorProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Fetch categories when faculty filter changes
  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (facultyFilter && facultyFilter !== 'all') {
          queryParams.append('faculty', facultyFilter);
        }
        
        const response = await fetch(`/api/categories?${queryParams.toString()}`);
        const data = await response.json();
        
        if (data.success && data.categories) {
          setCategories(data.categories);
          setFilteredCategories(data.categories);
        } else {
          console.error('Failed to fetch categories:', data.error);
        }
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, [facultyFilter]);

  // Filter categories based on search term
  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(category =>
        category.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  }, [searchTerm, categories]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setSearchTerm(category);
    setIsOpen(false);
    onCategorySelect(category);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setIsOpen(true);
  };

  const handleInputFocus = () => {
    setIsOpen(true);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="relative">
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearchChange}
          onFocus={handleInputFocus}
          onKeyDown={handleInputKeyDown}
          placeholder={isLoading ? "Loading categories..." : `Search categories${facultyFilter && facultyFilter !== 'all' ? ` for ${facultyFilter}` : ''}...`}
          disabled={disabled || isLoading}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
        />
        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          ) : (
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </div>
      </div>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {filteredCategories.length === 0 ? (
            <div className="px-3 py-2 text-gray-500 text-sm">
              {isLoading ? 'Loading...' : 'No categories found'}
            </div>
          ) : (
            filteredCategories.map((category, index) => (
              <div
                key={index}
                draggable={!!onCategoryDragStart}
                onDragStart={() => onCategoryDragStart?.(category)}
                onClick={() => handleCategorySelect(category)}
                className={`w-full text-left px-3 py-2 hover:bg-blue-50 focus:bg-blue-50 focus:outline-none text-sm ${
                  onCategoryDragStart ? 'cursor-move hover:bg-blue-100' : 'cursor-pointer'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{category}</span>
                  {onCategoryDragStart && (
                    <span className="text-gray-400 text-xs">⋮⋮</span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {selectedCategory && (
        <div className="mt-2 flex items-center space-x-2">
          <span className="text-sm text-gray-600">Selected:</span>
          <span className="text-sm font-medium text-blue-700 bg-blue-100 px-2 py-1 rounded">
            {selectedCategory}
          </span>
          <button
            onClick={() => {
              setSelectedCategory('');
              setSearchTerm('');
              onCategorySelect('');
            }}
            className="text-red-500 hover:text-red-700 text-sm"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
