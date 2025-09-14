export interface ParsedSubject {
  name: string;
  description: string;
  credits: number;
}

export interface ParsedSyllabus {
  studyField: string;
  subjects: ParsedSubject[];
  totalCredits: number;
  degreeLevel?: string;
}

export interface PdfParseResult {
  success: boolean;
  data?: ParsedSyllabus;
  error?: string;
}

