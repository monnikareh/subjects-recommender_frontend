# Subjects Recommender Frontend

A Next.js web application that helps students at Masaryk University create personalised course recommendations based on T-shape skill profiles. This project is part of a Master's thesis that assists students in building a customized syllabus that complements their mandatory study plan.

## Live Application

- **Frontend**: [https://recommender.dyn.cloud.e-infra.cz/](https://recommender.dyn.cloud.e-infra.cz/)
- **Backend API**: [https://recommender-api.dyn.cloud.e-infra.cz/docs](https://recommender-api.dyn.cloud.e-infra.cz/docs)

## Overview

The Subjects Recommender Frontend is an interactive web application that:

- **Analyses T-Shape Profiles**: Visualises and analyses student skill distributions using the T-shape model (depth vs. breadth)
- **Generates Course Recommendations**: Suggests courses based on desired T-shape profiles
- **Parses PDF syllabus**: Extracts course information from uploaded PDF syllabus
- **Provides Multiple Input Methods**: Supports syllabus upload, template selection, and manual T-shape design

### What is a T-Shape Profile?

A **T-shape profile** describes how your skills are distributed:
- **Depth** (the vertical stem) — your main area of expertise
- **Breadth** (the top bar) — basic knowledge across other areas

This tool helps students decide which courses to take to build their desired T-shape skill profile.

## Features

- **PDF Syllabus Upload**: Upload and parse PDF syllabus to automatically generate T-shape profiles
- **Interactive T-Shape Visualiser**: Visual representation of current and recommended T-shape profiles
- **Category Management**: Search and select from real university course categories
- **Template System**: Pre-built T-shape templates for common job positions (e.g., Software Engineer, Data Scientist)
- **Mandatory Courses Integration**: Generate T-shape from mandatory subjects
- **Advanced Filtering**: Filter categories by faculty and add custom target text filters
- **Recommendations**: Get personalised course recommendations based on your T-shape goals
- **Feedback System**: Submit feedback to help improve the system

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) 16.0.7 (App Router)
- **Language**: TypeScript 5
- **UI**: React 19.1.2, Tailwind CSS 4
- **Icons**: Lucide React
- **PDF Processing**: pdf-parse
- **Deployment**: Docker, Kubernetes (CERIT-SC Kubernetes platform)

## Prerequisites

- Node.js 20.9.0 or higher
- npm, yarn, pnpm, or bun
- Docker (optional, for containerised deployment)
- Access to the FastAPI backend service (see Environment Variables)

## 🚀 Getting Started

### Installation

1. Clone the repository or open the folder (repository is currently not public):
```bash
git clone repository-url
cd subjects-recommender_frontend
```

2. Install dependencies:
```bash
npm install
# or
yarn install
# or
pnpm install
```

### Development

Run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to see the application.

The page auto-updates as you edit files. You can start editing the page by modifying `src/app/page.tsx`.

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
npm run lint:fix  # Auto-fix linting issues
```

## Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```env
# FastAPI Backend URL
FASTAPI_URL=http://localhost:8000

# Next.js Public API URL
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### API Configuration

The application connects to a FastAPI backend service. Ensure the backend is running and accessible at the `FASTAPI_URL` specified in your environment variables.

## Project Structure

```
subjects-recommender_frontend/
├── src/
│   ├── app/
│   │   ├── api/              # API routes (Next.js API routes)
│   │   │   ├── analyze-tshape/
│   │   │   ├── categories/
│   │   │   ├── feedback/
│   │   │   ├── generate/
│   │   │   ├── recommendations/
│   │   │   ├── roles/
│   │   │   └── upload/
│   │   ├── components/       # React components
│   │   │   ├── Button.tsx
│   │   │   ├── CategorySelector.tsx
│   │   │   ├── FeedbackForm.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── RecommendationForm.tsx
│   │   │   ├── TShapeVisualizer.tsx
│   │   │   └── ...
│   │   ├── layout.tsx        # Root layout
│   │   ├── page.tsx          # Home page
│   │   └── globals.css       # Global styles
│   ├── config/
│   │   └── api.ts            # API configuration
│   ├── contexts/
│   │   └── TShapeContext.tsx # T-shape state management
│   ├── types/                # TypeScript type definitions
│   └── utils/
│       └── pdf-parser.ts     # PDF parsing utilities
├── public/                   # Static assets
├── kubernetes/               # Kubernetes deployment files
├── Dockerfile               # Docker image configuration
├── docker-compose.yml       # Docker Compose configuration
├── next.config.ts           # Next.js configuration
├── tailwind.config.js       # Tailwind CSS configuration
└── package.json
```

## API Endpoints

The application provides the following API routes that works directly with backend API:

- `POST /api/analyze-tshape` - Analyze subjects and generate T-shape profile
- `POST /api/upload` - Upload and parse PDF syllabus
- `GET /api/categories` - Get available course categories
- `GET /api/roles` - Get available role templates
- `POST /api/recommendations/simple` - Get course recommendations
- `GET /api/recommendations/status/[taskId]` - Check recommendation generation status
- `POST /api/feedback` - Submit user feedback

## Docker and Kubernetes Deployment
The `podman.sh` script builds the application container images, tags them appropriately, and pushes them to the **Harbor** registry ([https://cerit.io/harbor/projects](https://cerit.io/harbor/projects)).

Kubernetes deployment files are available in the `kubernetes/` directory:

- `deployment.yaml` - Application deployment
- `service.yaml` - Service configuration
- `ingress.yaml` - Ingress configuration
- `pvc.yml` - Persistent volume claim

## Customization

### Fonts

The project uses custom Muni fonts located in `public/fonts/`. The fonts are configured in `src/app/globals.css`.

### Styling

The project uses Tailwind CSS 4. Customize styles in:
- `tailwind.config.js` - Tailwind configuration
- `src/app/globals.css` - Global styles and font definitions

## Contributing

This is a Master's thesis project. For questions or contributions, please contact the author.

## Author

**Monika Reháková**

- LinkedIn: [Monika Reháková](https://www.linkedin.com/in/monika-reh%C3%A1kov%C3%A1-328896246/)

## License

This project is part of a Master's thesis at Masaryk University.