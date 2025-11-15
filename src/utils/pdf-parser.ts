import {ParsedSyllabus, PdfParseResult, RequestSubject} from "@/types/t-shape";

/**
 * Converts ligatures like ﬁ → fi, removes weird unicode spaces
 */
export function normalizeText(text: string): string {
  // Normalize unicode characters
  text = text.normalize('NFKD');
  // Replace non-breaking space with normal space
  text = text.replace(/\u00A0/g, ' ');
  return text;
}

/**
 * Extract text from PDF file using pdfjs-dist (browser-compatible)
 */
export async function extractTextFromPdf(file: File | ArrayBuffer): Promise<string> {
  try {
    // Dynamic import of pdfjs-dist
    const pdfjsLib = await import('pdfjs-dist');
    
    // Set worker source for pdfjs-dist
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
    
    let arrayBuffer: ArrayBuffer;
    if (file instanceof File) {
      arrayBuffer = await file.arrayBuffer();
      console.log('Parsing PDF file, size:', file.size, 'bytes');
    } else {
      arrayBuffer = file;
      console.log('Parsing PDF file, size:', arrayBuffer.byteLength, 'bytes');
    }
    
    // Load the PDF document
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    
    let fullText = '';
    
    // Extract text from all pages
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const textContent = await page.getTextContent();
      
      // Combine all text items from the page
      const pageText = textContent.items
        .map((item: any) => item.str)
        .join(' ');
      
      fullText += pageText + '\n';
    }
    
    if (!fullText || fullText.trim().length === 0) {
      throw new Error('No text content found in PDF');
    }
    
    console.log('Successfully extracted text from PDF, length:', fullText.length);
    return fullText;
    
  } catch (error) {
    console.error('Error reading PDF:', error);
    throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Extract study field from PDF text
 */
export function extractStudyField(text: string): string {
  console.log('Extracting study field from text');
  
  // Multiple patterns to find study field
  const patterns = [
    /Name of study field\s*:?\s*(.+)/i,
    /Study field\s*:?\s*(.+)/i,
    /Program\s*:?\s*(.+)/i,
    /Degree\s*:?\s*(.+)/i,
    /Field of study\s*:?\s*(.+)/i,
    /Study program\s*:?\s*(.+)/i,
    /Curriculum\s*:?\s*(.+)/i
  ];
  
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const field = match[1].trim();
      // Clean up the field name
      const cleanedField = field.split('\n')[0].split('Form of study')[0].trim();
      if (cleanedField && cleanedField.length > 2) {
        console.log('Found study field:', cleanedField);
        return cleanedField;
      }
    }
  }
  
  console.log('No study field found, using default');
  return 'Unknown';
}

/**
 * Clean text by removing noise words and normalizing
 */
function cleanSubjectText(text: string): string {
  let cleaned = text.toLowerCase();
  
  // Remove common metadata and noise
  const noisePatterns = [
    /extent and intensity.*?language of instruction[^a-z]*/gi,
    /guaranteed by.*?supplier department[^a-z]*/gi,
    /contact person.*?supplier department[^a-z]*/gi,
    /literature.*?teaching methods/gi,
    /teaching methods.*?assessment methods/gi,
    /assessment methods.*?language of instruction/gi,
    /page \d+ of\d+/gi,
    /isbn\s*[\d-]+/gi,
    /^\d{4}[^a-z]*/gm, // Years at start of line
    /^\d+\s*[a-z]+\s*$/gm, // Numbers with units
    /^[a-z]+\s*$/gm, // Single words
    /follow-up courses.*$/gi,
    /language of instruction.*$/gi,
    /teaching methods.*$/gi,
    /assessment methods.*$/gi,
    /literature.*$/gi,
    /guaranteed by.*$/gi,
    /contact person.*$/gi,
    /supplier department.*$/gi,
    /extent and intensity.*$/gi,
    /number of credits.*$/gi,
    /type of completion.*$/gi,
    /recommended type of completion.*$/gi,
    /other types of completion.*$/gi,
    /spring \d{4}/gi,
    /autumn \d{4}/gi,
    /,spring \d{4}/gi,
    /,autumn \d{4}/gi,
    /^\s*,\s*/gm, // Leading commas
    /^\s*$/gm, // Empty lines
  ];
  
  for (const pattern of noisePatterns) {
    cleaned = cleaned.replace(pattern, '');
  }
  
  // Clean up extra whitespace
  cleaned = cleaned.replace(/\s+/g, ' ').trim();
  
  // Remove very short descriptions (less than 20 characters)
  if (cleaned.length < 20) {
    return '';
  }
  
  return cleaned;
}

/**
 * Check if a string looks like a valid subject code
 */
function isValidSubjectCode(text: string): boolean {
  // Must contain letters and numbers (allow underscores as separators)
  if (!/[A-Za-z]/.test(text) || !/\d/.test(text)) {
    return false;
  }
  
  // Must not be just numbers
  if (/^\d+$/.test(text)) {
    return false;
  }
  
  // Must not be an ISBN
  if (/^ISBN\s*[\d-]+$/.test(text) || /^[\d-]{10,13}$/.test(text) || /^ISSN\s*[\d-]+$/.test(text)) {
    return false;
  }
  
  // Must not contain ISBN/ISSN patterns
  if (/ISBN\s*[\d-]+/.test(text) || /ISSN\s*[\d-]+/.test(text)) {
    return false;
  }
  
  // Must not be just a year
  if (/^(19|20)\d{2}$/.test(text)) {
    return false;
  }
  
  // Must not be page references
  if (/page\s+\d+\s+of\s*\d+/i.test(text)) {
    return false;
  }
  
  // Must not be just numbers with units
  if (/^\d+\s*[a-z]+$/i.test(text)) {
    return false;
  }
  
  // Must not be just metadata
  if (/^(extent|intensity|lecture|seminar|credit|ects)/i.test(text)) {
    return false;
  }
  
  // Must have reasonable length (not too short, not too long)
  if (text.length < 3 || text.length > 100) {
    return false;
  }
  
  return true;
}

/**
 * Extract subjects from PDF text
 */
export function extractSubjects(text: string): RequestSubject[] {
  console.log('Extracting subjects from text, length:', text.length);
  
  // Find the section after "Form of study" or similar markers
  const markers = ['Form of study', 'Study program', 'Curriculum', 'Courses', 'Subjects'];
  let workingText = text;
  
  for (const marker of markers) {
    if (text.toLowerCase().includes(marker.toLowerCase())) {
      const parts = text.split(new RegExp(marker, 'i'));
      if (parts.length > 1) {
        workingText = parts[1];
        console.log('Found marker:', marker);
        break;
      }
    }
  }
  
  // Split into lines and clean up
  const lines = workingText
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0 && !line.startsWith('•') && !line.startsWith('-'));
  
  const cleanText = lines.join('\n');
  console.log('Working text length after cleanup:', cleanText.length);
  
  // More specific patterns for subject codes - looking for course codes like PB162, VV050, SUS_213, etc.
  const subjectPatterns = [
    // Special pattern for courses with colons in the title (like SUS_213 Libretto or Music: what is in opera more important?)
    /\b[A-Z]{2,}_\d{2,}[A-Za-z0-9\s-]*:[^A-Z]{2,}(?=\n|$)/g,
    /\b[A-Z]{2,}\d{2,}[A-Za-z0-9\s-]*/g,  // PB162, VV050, etc.
    /\b[A-Z]{2,}\s+\d{2,}[A-Za-z0-9\s-]*/g,  // PB 162, VV 050, etc.
    /\b[A-Z]{2,}\d{3}[A-Za-z0-9\s-]*/g,  // CORE052, etc.
    /\b[A-Z]{2,}_\d{2,}[A-Za-z0-9\s-]*/g,  // SUS_213, etc.
    /\b[A-Z]{2,}_\d{3}[A-Za-z0-9\s-]*/g,  // SUS_213, etc.
  ];
  
  let nameMatches: string[] = [];
  for (const pattern of subjectPatterns) {
    const matches = cleanText.match(pattern) || [];
    nameMatches = [...nameMatches, ...matches];
  }
  
  // Remove duplicates and prioritize longer matches (complete titles over partial ones)
  nameMatches = [...new Set(nameMatches)]
    .sort((a, b) => b.length - a.length) // Sort by length, longest first
    .filter((name, index, arr) => {
      // Remove shorter matches that are contained in longer ones
      return !arr.slice(0, index).some(longerName => longerName.includes(name.trim()));
    });
  
  // Filter out invalid subject codes
  nameMatches = [...new Set(nameMatches)]
    .map(name => name.trim())
    .filter(name => isValidSubjectCode(name));
  
  console.log('Found valid subject names:', nameMatches);
  
  // Extract course descriptions - look for text after subject codes
  const subjects: RequestSubject[] = [];
  
  for (const subjectName of nameMatches) {
    // Find the subject in the text and extract description that follows
    const subjectIndex = cleanText.indexOf(subjectName);
    if (subjectIndex === -1) continue;
    
    // Look for description after the subject name
    let description = '';
    const afterSubject = cleanText.substring(subjectIndex + subjectName.length);
    
    // Find the next subject or end of meaningful text
    const nextSubjectMatch = afterSubject.match(/\b[A-Z]{2,}[_\s]?\d{2,}[A-Za-z0-9\s-]*/);
    const nextSubjectIndex = nextSubjectMatch ? afterSubject.indexOf(nextSubjectMatch[0]) : afterSubject.length;
    
    // Extract description text
    const descriptionText = afterSubject.substring(0, nextSubjectIndex).trim();
    
    // Try to find the actual course description/objectives
    const courseObjectivePatterns = [
      /(?:course objectives?|description|overview|aim|goal)[\s\S]*?(?=literature|teaching methods|assessment methods|guaranteed by|contact person|supplier department|extent and intensity|language of instruction|follow-up courses|$)/gi,
      /(?:during this course|the goal|the aim|students will|this course)[\s\S]*?(?=literature|teaching methods|assessment methods|guaranteed by|contact person|supplier department|extent and intensity|language of instruction|follow-up courses|$)/gi,
    ];
    
    let foundDescription = '';
    for (const pattern of courseObjectivePatterns) {
      const match = descriptionText.match(pattern);
      if (match && match[0].length > 50) { // Only use if substantial content
        foundDescription = match[0];
        break;
      }
    }
    
    // If no specific course objectives found, use the first meaningful paragraph
    if (!foundDescription) {
      const lines = descriptionText.split('\n').filter(line => line.trim().length > 20);
      if (lines.length > 0) {
        foundDescription = lines[0];
      }
    }
    
    // Clean up the description
    description = cleanSubjectText(foundDescription || descriptionText);
    
    // Extract credits - look for patterns like "3 credit(s)" or "Number of credits: 3"
    let credits = 0;
    const creditPatterns = [
      /(\d+)\s*credit(?:s)?/gi,
      /Number of credits?:\s*(\d+)/gi,
      /ECTS:\s*(\d+)/gi
    ];
    
    for (const pattern of creditPatterns) {
      const match = descriptionText.match(pattern);
      if (match) {
        const creditMatch = match[0].match(/(\d+)/);
        if (creditMatch) {
          credits = parseInt(creditMatch[1], 10);
          break;
        }
      }
    }
    
    // If no credits found in description, try to find in the subject name area
    if (credits === 0) {
      const subjectArea = cleanText.substring(Math.max(0, subjectIndex - 200), subjectIndex + 200);
      for (const pattern of creditPatterns) {
        const match = subjectArea.match(pattern);
        if (match) {
          const creditMatch = match[0].match(/(\d+)/);
          if (creditMatch) {
            credits = parseInt(creditMatch[1], 10);
            break;
          }
        }
      }
    }
    
    // Only add subjects with meaningful names and descriptions
    if (subjectName.length > 2 && (description.length > 10 || credits > 0)) {
      subjects.push({
        name: subjectName,
        description: description,
        credits: credits
      });
    }
  }
  
  console.log('Extracted subjects:', subjects.length);
  return subjects;
}

/**
 * Parse PDF and extract syllabus information
 */
export async function parsePdfSyllabus(file: File): Promise<PdfParseResult> {
  try {
    // Validate file type
    if (file.type !== 'application/pdf') {
      return {
        success: false,
        error: 'Only PDF files are allowed'
      };
    }

    // Validate file size (10MB limit)
    if (file.size > 10 * 1024 * 1024) {
      return {
        success: false,
        error: 'File size too large (max 10MB)'
      };
    }

    // Extract raw text from PDF
    const rawText = await extractTextFromPdf(file);
    
    // Normalize the text
    const normalizedText = normalizeText(rawText);
    
    // Extract study field
    const studyField = extractStudyField(normalizedText);
    
    // Extract subjects
    const subjects = extractSubjects(normalizedText);
    
    // Calculate total credits
    const totalCredits = subjects.reduce((sum, subject) => sum + subject.credits, 0);
    
    const parsedData: ParsedSyllabus = {
      studyField,
      subjects,
      totalCredits,
      degreeLevel: 'Bachelor' // Default assumption, could be extracted from text
    };
    
    return {
      success: true,
      data: parsedData
    };
    
  } catch (error) {
    console.error('PDF parsing error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown parsing error'
    };
  }
}
