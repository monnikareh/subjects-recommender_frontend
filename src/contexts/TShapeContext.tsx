'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { TShape, Subject, RequestSubject } from '@/types/t-shape';

interface TShapeContextType {
  // T-Shape Analysis Data
  tshapeAnalysis: TShape | null;
  setTshapeAnalysis: (analysis: TShape | null) => void;
  
  // T-Shape Subjects (for visualization)
  topSubjects: Subject[];
  bottomSubjects: Subject[];
  setTopSubjects: (subjects: Subject[]) => void;
  setBottomSubjects: (subjects: Subject[]) => void;
  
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
  addSubjectToTShape: (subject: Subject, position: 'top' | 'bottom') => void;
  removeSubjectFromTShape: (subjectId: number, position: 'top' | 'bottom') => void;
  getAllTShapeSubjects: () => Subject[];
  clearTShape: () => void;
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
  
  // T-Shape Subjects
  const [topSubjects, setTopSubjects] = useState<Subject[]>([]);
  const [bottomSubjects, setBottomSubjects] = useState<Subject[]>([]);
  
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
  const addSubjectToTShape = useCallback((subject: Subject, position: 'top' | 'bottom') => {
    if (position === 'top') {
      setTopSubjects(prev => [...prev, subject]);
    } else {
      setBottomSubjects(prev => [...prev, subject]);
    }
  }, []);

  // Helper function to remove subject from T-shape
  const removeSubjectFromTShape = useCallback((subjectId: number, position: 'top' | 'bottom') => {
    if (position === 'top') {
      setTopSubjects(prev => prev.filter(s => s.id !== subjectId));
    } else {
      setBottomSubjects(prev => prev.filter(s => s.id !== subjectId));
    }
  }, []);

  // Helper function to get all T-shape subjects
  const getAllTShapeSubjects = useCallback(() => {
    return [...topSubjects, ...bottomSubjects];
  }, [topSubjects, bottomSubjects]);

  // Helper function to clear T-shape
  const clearTShape = useCallback(() => {
    setTopSubjects([]);
    setBottomSubjects([]);
    setBreadthCategories([]);
    setDepthCategories([]);
    setBreadthSentences([]);
    setDepthSentences([]);
    setCategoryTargetTexts({});
    setTshapeAnalysis(null);
    setOriginalSubjects([]);
  }, []);

  const value: TShapeContextType = {
    // T-Shape Analysis Data
    tshapeAnalysis,
    setTshapeAnalysis,
    
    // T-Shape Subjects
    topSubjects,
    bottomSubjects,
    setTopSubjects,
    setBottomSubjects,
    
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
    addSubjectToTShape,
    removeSubjectFromTShape,
    getAllTShapeSubjects,
    clearTShape,
  };

  return (
    <TShapeContext.Provider value={value}>
      {children}
    </TShapeContext.Provider>
  );
};

