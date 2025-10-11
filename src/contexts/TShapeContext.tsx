'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { TShape, SelectedCategory, RequestSubject, RoleTemplate } from '@/types/t-shape';

interface TShapeContextType {
  // T-Shape Analysis Data
  tshapeAnalysis: TShape | null;
  setTshapeAnalysis: (analysis: TShape | null) => void;
  
  // Recommended T-Shape Analysis Data
  recommendedTshapeAnalysis: TShape | null;
  setRecommendedTshapeAnalysis: (analysis: TShape | null) => void;
  
  // T-Shape Categories (for visualization)
  topCategories: SelectedCategory[];
  bottomCategories: SelectedCategory[];
  setTopCategories: (categories: SelectedCategory[]) => void;
  setBottomCategories: (subjects: SelectedCategory[]) => void;
  
  // Recommended T-Shape Categories (for visualization)
  recommendedTopCategories: SelectedCategory[];
  recommendedBottomCategories: SelectedCategory[];
  setRecommendedTopCategories: (subjects: SelectedCategory[]) => void;
  setRecommendedBottomCategories: (subjects: SelectedCategory[]) => void;
  
  // Categories
  breadthCategories: string[];
  depthCategories: string[];
  setBreadthCategories: (categories: string[]) => void;
  setDepthCategories: (categories: string[]) => void;
  
  // Custom sentences for categories
  breadthSentences: string[];
  depthSentences: string[];
  setBreadthSentences: (sentences: string[]) => void;
  setDepthSentences: (sentences: string[]) => void;
  
  
  // Category Target Texts
  categoryTargetTexts: Record<string, string>;
  setCategoryTargetTexts: (texts: Record<string, string>) => void;
  updateCategoryTargetText: (category: string, text: string) => void;
  
  // Faculty Filter
  facultyFilter: string;
  setFacultyFilter: (filter: string) => void;
  
  // Original Subjects (for completed courses)
  originalSubjects: RequestSubject[];
  setOriginalSubjects: (subjects: RequestSubject[]) => void;
  
  // Helper functions
  addCategoryToTShape: (subject: SelectedCategory, position: 'top' | 'bottom') => void;
  removeCategoryFromTShape: (subjectId: number, position: 'top' | 'bottom') => void;
  getAllTShapeCategories: () => SelectedCategory[];
  clearTShape: () => void;
  
  // Template loading functions
  loadTemplate: (template: RoleTemplate) => void;
  
  // Recommended T-shape helper functions
  addCategoryToRecommendedTShape: (subject: SelectedCategory, position: 'top' | 'bottom') => void;
  removeCategoryFromRecommendedTShape: (subjectId: number, position: 'top' | 'bottom') => void;
  getAllRecommendedTShapeCategories: () => SelectedCategory[];
  clearRecommendedTShape: () => void;
}

const TShapeContext = createContext<TShapeContextType | undefined>(undefined);

export const useTShape = () => {
  const context = useContext(TShapeContext);
  if (context === undefined) {
    throw new Error('useTShape must be used within a TShapeProvider');
  }
  return context;
};

interface TShapeProviderProps {
  children: ReactNode;
}

export const TShapeProvider: React.FC<TShapeProviderProps> = ({ children }) => {
  // T-Shape Analysis Data
  const [tshapeAnalysis, setTshapeAnalysis] = useState<TShape | null>(null);
  
  // Recommended T-Shape Analysis Data
  const [recommendedTshapeAnalysis, setRecommendedTshapeAnalysis] = useState<TShape | null>(null);
  
  // T-Shape Categories
  const [topCategories, setTopCategories] = useState<SelectedCategory[]>([]);
  const [bottomCategories, setBottomCategories] = useState<SelectedCategory[]>([]);
  
  // Recommended T-Shape Subjects
  const [recommendedTopCategories, setRecommendedTopCategories] = useState<SelectedCategory[]>([]);
  const [recommendedBottomCategories, setRecommendedBottomCategories] = useState<SelectedCategory[]>([]);
  
  // Categories
  const [breadthCategories, setBreadthCategories] = useState<string[]>([]);
  const [depthCategories, setDepthCategories] = useState<string[]>([]);
  
  // Custom sentences for categories
  const [breadthSentences, setBreadthSentences] = useState<string[]>([]);
  const [depthSentences, setDepthSentences] = useState<string[]>([]);
  
  
  // Category Target Texts
  const [categoryTargetTexts, setCategoryTargetTexts] = useState<Record<string, string>>({});
  
  // Faculty Filter
  const [facultyFilter, setFacultyFilter] = useState<string>('all');
  
  // Original Subjects
  const [originalSubjects, setOriginalSubjects] = useState<RequestSubject[]>([]);

  // Helper function to update category target text
  const updateCategoryTargetText = useCallback((category: string, text: string) => {
    setCategoryTargetTexts(prev => ({
      ...prev,
      [category]: text
    }));
  }, []);

  // Helper function to add subject to T-shape
  const addCategoryToTShape = useCallback((subject: SelectedCategory, position: 'top' | 'bottom') => {
    if (position === 'top') {
      setTopCategories(prev => [...prev, subject]);
    } else {
      setBottomCategories(prev => [...prev, subject]);
    }
  }, []);

  // Helper function to remove subject from T-shape
  const removeCategoryFromTShape = useCallback((subjectId: number, position: 'top' | 'bottom') => {
    if (position === 'top') {
      setTopCategories(prev => prev.filter(s => s.id !== subjectId));
    } else {
      setBottomCategories(prev => prev.filter(s => s.id !== subjectId));
    }
  }, []);

  // Helper function to get all T-shape subjects
  const getAllTShapeCategories = useCallback(() => {
    return [...topCategories, ...bottomCategories];
  }, [topCategories, bottomCategories]);

  // Helper function to clear T-shape
  const clearTShape = useCallback(() => {
    setTopCategories([]);
    setBottomCategories([]);
    setBreadthCategories([]);
    setDepthCategories([]);
    setBreadthSentences([]);
    setDepthSentences([]);
    setCategoryTargetTexts({});
    setTshapeAnalysis(null);
    setOriginalSubjects([]);
  }, []);

  // Helper function to add subject to recommended T-shape
  const addCategoryToRecommendedTShape = useCallback((subject: SelectedCategory, position: 'top' | 'bottom') => {
    if (position === 'top') {
      setRecommendedTopCategories(prev => [...prev, subject]);
    } else {
      setRecommendedBottomCategories(prev => [...prev, subject]);
    }
  }, []);

  // Helper function to remove subject from recommended T-shape
  const removeCategoryFromRecommendedTShape = useCallback((subjectId: number, position: 'top' | 'bottom') => {
    if (position === 'top') {
      setRecommendedTopCategories(prev => prev.filter(s => s.id !== subjectId));
    } else {
      setRecommendedBottomCategories(prev => prev.filter(s => s.id !== subjectId));
    }
  }, []);

  // Helper function to get all recommended T-shape subjects
  const getAllRecommendedTShapeCategories = useCallback(() => {
    return [...recommendedTopCategories, ...recommendedBottomCategories];
  }, [recommendedTopCategories, recommendedBottomCategories]);

  // Helper function to clear recommended T-shape
  const clearRecommendedTShape = useCallback(() => {
    setRecommendedTopCategories([]);
    setRecommendedBottomCategories([]);
    setRecommendedTshapeAnalysis(null);
  }, []);

  // Helper function to load template into T-shape
  const loadTemplate = useCallback((template: RoleTemplate) => {
    // Clear existing T-shape
    setTopCategories([]);
    setBottomCategories([]);
    setBreadthCategories([]);
    setDepthCategories([]);
    setBreadthSentences([]);
    setDepthSentences([]);
    setCategoryTargetTexts({});
    
    // Check if this is a template with database categories (like "developer", "software engineer")
    const hasDatabaseCategories = template.role === 'developer' || template.role === 'software engineer';
    
    if (hasDatabaseCategories) {
      // For templates with database categories, use the existing logic
      // Convert depth categories to SelectedCategory objects
      const depthCategories: SelectedCategory[] = template.depth_categories.map((category, index) => ({
        id: Date.now() + index,
        name: category.name,
        category: category.name,
        position: 'bottom' as const
      }));
      
      // Convert breadth categories to SelectedCategory objects
      const breadthCategories: SelectedCategory[] = template.breadth_categories.map((category, index) => ({
        id: Date.now() + template.depth_categories.length + index,
        name: category.name,
        category: category.name,
        position: 'top' as const
      }));
      
      // Set the categories in the T-shape
      setTopCategories(breadthCategories);
      setBottomCategories(depthCategories);
      
      // Set the category names for the form
      setBreadthCategories(template.breadth_categories.map(cat => cat.name));
      setDepthCategories(template.depth_categories.map(cat => cat.name));
      
      // Set the descriptions as target texts for each category
      const targetTexts: Record<string, string> = {};
      
      // Add depth category descriptions as target texts
      template.depth_categories.forEach(category => {
        targetTexts[category.name] = category.description;
      });
      
      // Add breadth category descriptions as target texts
      template.breadth_categories.forEach(category => {
        targetTexts[category.name] = category.description;
      });
      
      setCategoryTargetTexts(targetTexts);
    } else {
      // For other templates, treat as custom categories (sentences)
      // Convert depth categories to custom sentences
      const depthSentences = template.depth_categories.map(category => 
        `${category.name}: ${category.description}`
      );
      
      // Convert breadth categories to custom sentences
      const breadthSentences = template.breadth_categories.map(category => 
        `${category.name}: ${category.description}`
      );
      
      // Set as sentences (custom categories) - this will be sent as breadth_sentences and depth_sentences
      setBreadthSentences(breadthSentences);
      setDepthSentences(depthSentences);
      
      // Keep breadthCategories and depthCategories empty for non-database templates
      setBreadthCategories([]);
      setDepthCategories([]);
      
      // Create custom SelectedCategory objects for visualization with a special marker
      const customDepthCategories: SelectedCategory[] = template.depth_categories.map((category, index) => ({
        id: Date.now() + index,
        name: `${category.name}: ${category.description}`,
        category: `TEMPLATE_${category.name}: ${category.description}`,
        position: 'bottom' as const
      }));
      
      const customBreadthCategories: SelectedCategory[] = template.breadth_categories.map((category, index) => ({
        id: Date.now() + template.depth_categories.length + index,
        name: `${category.name}: ${category.description}`,
        category: `TEMPLATE_${category.name}: ${category.description}`,
        position: 'top' as const
      }));
      
      // Set the custom categories in the T-shape
      setTopCategories(customBreadthCategories);
      setBottomCategories(customDepthCategories);
    }
  }, []);

  const value: TShapeContextType = {
    // T-Shape Analysis Data
    tshapeAnalysis,
    setTshapeAnalysis,
    
    // Recommended T-Shape Analysis Data
    recommendedTshapeAnalysis,
    setRecommendedTshapeAnalysis,
    
    // T-Shape Subjects
    topCategories: topCategories,
    bottomCategories: bottomCategories,
    setTopCategories: setTopCategories,
    setBottomCategories: setBottomCategories,
    
    // Recommended T-Shape Subjects
    recommendedTopCategories: recommendedTopCategories,
    recommendedBottomCategories: recommendedBottomCategories,
    setRecommendedTopCategories: setRecommendedTopCategories,
    setRecommendedBottomCategories: setRecommendedBottomCategories,
    
    // Categories
    breadthCategories,
    depthCategories,
    setBreadthCategories,
    setDepthCategories,
    
    // Custom sentences for categories
    breadthSentences,
    depthSentences,
    setBreadthSentences,
    setDepthSentences,
    
    
    // Category Target Texts
    categoryTargetTexts,
    setCategoryTargetTexts,
    updateCategoryTargetText,
    
    // Faculty Filter
    facultyFilter,
    setFacultyFilter,
    
    // Original Subjects
    originalSubjects,
    setOriginalSubjects,
    
    // Helper functions
    addCategoryToTShape,
    removeCategoryFromTShape,
    getAllTShapeCategories,
    clearTShape,
    
    // Template loading functions
    loadTemplate,
    
    // Recommended T-shape helper functions
    addCategoryToRecommendedTShape,
    removeCategoryFromRecommendedTShape,
    getAllRecommendedTShapeCategories,
    clearRecommendedTShape,
  };

  return (
    <TShapeContext.Provider value={value}>
      {children}
    </TShapeContext.Provider>
  );
};

