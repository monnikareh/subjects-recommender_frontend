// API Configuration
export const API_CONFIG = {
  FASTAPI_URL: process.env.FASTAPI_URL || 'http://localhost:8000',
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
};

// T-Shape Analysis Configuration
export const TSHAPE_CONFIG = {
  DEFAULT_FACULTY_FILTER: null, // null means no filter
  DEFAULT_MIN_PERCENTAGE: null, // null means use dynamic threshold
  TIMEOUT_MS: 30000, // 30 seconds timeout for FastAPI calls
};

