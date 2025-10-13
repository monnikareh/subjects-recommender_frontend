import {RequestSubject, RoleTemplate, SelectedCategory, TShape} from "@/types/t-shape";

export type TShapeContextType = {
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
    originalSubjects: string[];
    setOriginalSubjects: (subjects: string[]) => void;

    // Helper functions
    addCategoryToTShape: (subject: SelectedCategory, position: 'top' | 'bottom') => void;
    removeCategoryFromTShape: (subjectId: number, position: 'top' | 'bottom') => void;
    reorderCategoryInTShape: (subjectId: number | undefined, newIndex: number, position: "top" | "bottom") => void;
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
