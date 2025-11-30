import type { Metadata } from "next";
import './globals.css'
import localFont from 'next/font/local'
import { TShapeProvider } from "@/contexts/TShapeContext";
import Image from 'next/image';

export const metadata: Metadata = {
  title: "T-Shape Subject Recommender",
};

// Muni font for headings/titles
const muni = localFont({
    src: [
        { path: '../../public/fonts/WOFF 2/Muni-Light.woff2', weight: '300', style: 'normal' },
        { path: '../../public/fonts/WOFF 2/Muni-Regular.woff2', weight: '400', style: 'normal' },
        { path: '../../public/fonts/WOFF 2/Muni-Medium.woff2', weight: '500', style: 'normal' },
        { path: '../../public/fonts/WOFF 2/Muni-Bold.woff2', weight: '700', style: 'normal' },
    ],
    variable: '--font-muni',
    display: 'swap',
})


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={muni.variable}>
    <body className="font-sans antialiased">
        <TShapeProvider>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100">
                <div className="flex items-center justify-between">

                    <div className="w-24 h-12 md:w-48 md:h-24 relative md:mt-2">
                        <Image
                            src="/seslab-logo/EN_logo_color.png"
                            alt="Left Logo"
                            fill
                            style={{ objectFit: 'contain' }}
                        />
                    </div>

                    <h1 className="font-muni text-3xl md:text-4xl font-bold text-gray-900 text-center flex-1 mt-2 mb-2 md:mb-0 md:mt-0">
                        T-Shape Courses Recommender
                    </h1>

                    <div className="w-24 h-12 md:w-48 md:h-24 relative mt-2">
                        <Image
                            src="/muni-fi-logo.png"
                            alt="Right Logo"
                            fill
                            style={{ objectFit: 'contain' }}
                        />
                    </div>
                </div>

                <div className="text-center">
                    <p className="text-sm md:text-lg text-gray-600 max-w-2xl mx-auto font-sans px-18 md:px-0">
                        Create your personalized T-shaped skill profile and get recommendations of courses.
                    </p>
                </div>

                {children}
            </div>

        </TShapeProvider>
      </body>
    </html>
  );
}
