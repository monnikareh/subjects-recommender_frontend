# Migration from Next.js to Pure React

This application has been successfully migrated from Next.js to pure React using Vite.

## Changes Made

### 1. Build System
- Replaced Next.js with Vite
- Updated `package.json` scripts:
  - `dev`: Now uses `vite` instead of `next dev`
  - `build`: Now uses `vite build` instead of `next build`
  - `preview`: Added for previewing production builds

### 2. Project Structure
- Moved components from `src/app/components/` to `src/components/`
- Created `src/App.tsx` as the main application component
- Created `src/Root.tsx` for layout and provider setup
- Created `src/main.tsx` as the entry point
- Created `index.html` in the root directory

### 3. API Calls
- All Next.js API routes (`/api/*`) have been replaced with direct FastAPI calls
- API configuration now uses Vite environment variables (`import.meta.env.VITE_FASTAPI_URL`)
- Updated components:
  - `CategorySelector.tsx`
  - `FeedbackForm.tsx`
  - `TemplateSelector.tsx`
  - `RecommendationForm.tsx`
  - `TShapeVisualizer.tsx`
  - `RecommendationDisplay.tsx`
  - `App.tsx`

### 4. Font Loading
- Replaced Next.js `localFont` with CSS `@font-face` declarations in `src/index.css`
- Font files are served from `/public/fonts/WOFF/`

### 5. Images
- Replaced Next.js `Image` component with regular `<img>` tags in `Root.tsx`

### 6. TypeScript Configuration
- Updated `tsconfig.json` for Vite compatibility
- Created `tsconfig.node.json` for Vite config file

### 7. Removed Next.js Dependencies
- Removed `next` package
- Removed `pdf-parse` (was only used in Next.js API routes)
- Removed `eslint-config-next`

## PDF Parsing

**PDF parsing is now handled entirely in the browser!**

The PDF parsing functionality has been migrated from the Next.js API route to client-side processing using `pdfjs-dist` (Mozilla's PDF.js library).

### Changes Made:

1. **Replaced `pdf-parse` with `pdfjs-dist`:**
   - `pdf-parse` was a Node.js-only library that required server-side execution
   - `pdfjs-dist` is browser-compatible and works entirely in the client
   - Updated `src/utils/pdf-parser.ts` to use `pdfjs-dist` instead

2. **Updated `App.tsx`:**
   - PDF parsing now happens directly in the browser when a file is uploaded
   - No backend endpoint is needed for PDF parsing
   - The parsed data is used directly to analyze the T-shape

3. **Benefits:**
   - No server load for PDF parsing
   - Faster processing (no network round-trip)
   - Works offline
   - Better privacy (PDFs never leave the user's browser)

The PDF parsing logic remains the same - it extracts text from PDFs and parses it to find study fields and subjects. All the parsing logic in `src/utils/pdf-parser.ts` is unchanged, only the PDF text extraction method was updated.

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_FASTAPI_URL=http://localhost:8000
```

See `.env.example` for reference.

## Running the Application

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

4. Preview production build:
   ```bash
   npm run preview
   ```

## Notes

- All `'use client'` directives have been removed (not needed in pure React)
- The application is now a Single Page Application (SPA)
- All API calls are made directly from the browser to the FastAPI backend
- CORS must be properly configured on your FastAPI backend to allow requests from the frontend

