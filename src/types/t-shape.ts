export type Category = {
    name: string;
    percentage: number;   // fraction like 0.40 (40%)
    credits: number;      // number of credits in this category
    is_depth: boolean;    // whether it belongs to depth
}

export type SelectedCategory = {
    id?: number;
    name: string;
    description?: string;
    // credits: number;
    category: string;
    position?: 'top' | 'bottom';
    x?: number;
    y?: number;
}

export type RequestSubject = {
    name: string;
    description?: string;
    credits: number;
}

export type ParsedSyllabus = {
    studyField: string;
    subjects: RequestSubject[];
    totalCredits: number;
    degreeLevel?: string;
}

export type PdfParseResult = {
    success: boolean;
    data?: ParsedSyllabus;
    error?: string;
}

export type TShapeRequest = {
    subjects: RequestSubject[];
    faculty_filter?: string;
    min_percentage?: number;
    completed_courses?: string[];
}

interface CategoryInfo {
    name: string;
    percentage: number;
    credits: number;
    is_depth: boolean;
}

export type TShapeResponse = {
    depth: number;
    breadth: number;
    depth_categories: string[];
    breadth_categories: string[];
    category_percentages: Record<string, number>;
    all_categories: CategoryInfo[];
    threshold_used: number;
    matched_subjects: number;
    unmatched_subjects: number;
    total_subjects: number;
    total_credits: number;
    database_courses_used: number;
}

export type TShape = {
    depth: number;                       // e.g., 0.75
    breadth: number;                     // e.g., 3
    depth_categories: string[];          // ["algorithms", "programming"]
    breadth_categories: string[];        // ["networks", "databases"]
    category_percentages: Record<string, number>; // legacy format (e.g., { programming: 0.4 })
    all_categories: Category[];
    threshold_used: number;
    matched_subjects: number;
    total_subjects: number;
    total_credits: number;
    database_courses_used: number;
    original_subjects?: string[];
    category_target_texts?: Record<string, string>;
}

export type RoleCategory = {
    name: string;
    description: string;
}

export type RoleTemplate = {
    role: string;
    depth_categories: RoleCategory[];
    breadth_categories: RoleCategory[];
}


