import { useState, useEffect, useRef } from 'react';
import { API_CONFIG } from '@/config/api';

interface CategorySelectorProps {
  onCategorySelect: (category: string) => void;
  facultyFilter: string;
  disabled?: boolean;
  onCategoryDragStart?: (category: string) => void;
  onCustomCategoryAdd?: (category: string) => void;
  customCategories?: string[];
}

export default function CategorySelector({ onCategorySelect, facultyFilter, disabled = false, onCategoryDragStart, onCustomCategoryAdd, customCategories = [] }: CategorySelectorProps) {
  const [categories, setCategories] = useState<string[]>([]);
  const [filteredCategories, setFilteredCategories] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customCategoryInput, setCustomCategoryInput] = useState('');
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
        
        const url = `${API_CONFIG.FASTAPI_URL}/categories${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
        const response = await fetch(url);
        
        if (response.ok) {
          const categories = await response.json();
          setCategories(categories);
          setFilteredCategories(categories);
        } else {
          console.error('Failed to fetch categories:', response.statusText);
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

  const handleAddCustomCategory = () => {
    if (customCategoryInput.trim() && onCustomCategoryAdd) {
      onCustomCategoryAdd(customCategoryInput.trim());
      setCustomCategoryInput('');
      setShowCustomInput(false);
      setIsOpen(false);
    }
  };

  const handleCustomCategoryDragStart = (category: string) => {
    if (onCategoryDragStart) {
      onCategoryDragStart(category);
    }
  };

  const handleCustomInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomCategory();
    } else if (e.key === 'Escape') {
      setShowCustomInput(false);
      setCustomCategoryInput('');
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
                placeholder={
                    isLoading
                        ? "Loading categories..."
                        : `Search categories${
                            facultyFilter && facultyFilter !== "all"
                                ? ` for ${facultyFilter}`
                                : ""
                        }...`
                }
                disabled={disabled || isLoading}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
            />

            <button
                type="button"
                onClick={() => {
                    if (!disabled && !isLoading) {
                        if (isOpen) {
                            // close it if already open (optional)
                            setIsOpen(false);
                        } else {
                            // mimic input focus behavior
                            handleInputFocus();
                        }
                    }
                }}
                className="absolute inset-y-0 right-0 flex items-center pr-3 cursor-pointer focus:outline-none"
            >
                {isLoading ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                ) : (
                    <svg
                        className={`w-4 h-4 text-gray-400 transition-transform ${
                            isOpen ? "rotate-180" : ""
                        }`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                        />
                    </svg>
                )}
            </button>
        </div>

        {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {/* Custom Category Input */}
          {!showCustomInput ? (
            <div
              onClick={() => setShowCustomInput(true)}
              className="w-full text-left px-3 py-2 hover:bg-purple-50 focus:bg-purple-50 focus:outline-none text-sm cursor-pointer border-b border-gray-200"
            >
              <div className="flex items-center justify-between">
                <span className="text-blue-700 font-medium">+ Add Custom Category</span>
                <span className="text-purple-400 text-xs">✨</span>
              </div>
            </div>
          ) : (
            <div className="px-3 py-2 border-b border-gray-200 bg-purple-50">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customCategoryInput}
                  onChange={(e) => setCustomCategoryInput(e.target.value)}
                  onKeyDown={handleCustomInputKeyDown}
                  placeholder="Enter custom category name..."
                  className="flex-1 px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-700"
                  autoFocus
                />
                <button
                  onClick={handleAddCustomCategory}
                  disabled={!customCategoryInput.trim()}
                  className="px-2 py-1 bg-blue-700 hover:bg-blue-800 disabled:bg-gray-400 text-white text-xs rounded"
                >
                  Add
                </button>
                <button
                  onClick={() => {
                    setShowCustomInput(false);
                    setCustomCategoryInput('');
                  }}
                  className="px-2 py-1 bg-gray-500 hover:bg-gray-600 text-white text-xs rounded"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Custom Categories */}
          {customCategories.length > 0 && (
            <div className="px-3 py-2 bg-blue-50 border-b border-blue-200">
              <div className="text-xs font-medium text-blue-700 mb-1">Custom Categories</div>
              {customCategories
                .filter(category => 
                  searchTerm.trim() === '' || 
                  category.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((category, index) => (
                  <div
                    key={`custom-${index}`}
                    draggable={!!onCategoryDragStart}
                    onDragStart={() => handleCustomCategoryDragStart(category)}
                    onClick={() => handleCategorySelect(category)}
                    className={`w-full text-left px-2 py-1 hover:bg-blue-100 focus:bg-blue-100 focus:outline-none text-sm rounded ${
                      onCategoryDragStart ? 'cursor-move hover:bg-blue-200' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-blue-800">{category}</span>
                      {onCategoryDragStart && (
                        <span className="text-blue-400 text-xs">⋮⋮</span>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {/* Regular Categories */}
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
