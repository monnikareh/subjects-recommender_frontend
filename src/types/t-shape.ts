export interface Category {
    name: string;
    percentage: number;   // fraction like 0.40 (40%)
    credits: number;      // number of credits in this category
    is_depth: boolean;    // whether it belongs to depth
}

export interface SelectedCategory {
    id?: number;
    name: string;
    description?: string;
    credits: number;
    category: string;
    position?: 'top' | 'bottom';
    x?: number;
    y?: number;
}

export interface RequestSubject {
    name: string;
    description: string;
    credits: number;
}

export interface TShape {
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
    original_subjects?: RequestSubject[]; // Original subjects with course codes for completed_courses
    category_target_texts?: Record<string, string>;
}
