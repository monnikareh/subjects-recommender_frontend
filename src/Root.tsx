import { TShapeProvider } from "@/contexts/TShapeContext";
import App from "./App";

export default function Root() {
  return (
    <TShapeProvider>
      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen">
        <div className="flex items-center justify-between">
          <div className="w-48 h-24 relative mt-2">
            <img
              src="/seslab-logo/EN_logo_color.png"
              alt="Left Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <h1 className="text-4xl font-bold text-gray-900 font-muni text-center flex-1">
            T-Shape Subject Recommender
          </h1>

          <div className="w-48 h-24 relative mt-2">
            <img
              src="/muni-fi-logo.png"
              alt="Right Logo"
              className="w-full h-full object-contain"
            />
          </div>
        </div>

        <div className="text-center">
          <p className="text-lg text-gray-600 max-w-2xl mx-auto font-sans mb-4">
            Create your personalized T-shaped skill profile and get subject recommendations.
          </p>
        </div>

        <App />
      </div>
    </TShapeProvider>
  );
}

