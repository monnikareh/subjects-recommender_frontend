import type { Metadata } from "next";
import './globals.css'
import localFont from 'next/font/local'
import { TShapeProvider } from "@/contexts/TShapeContext";
import Image from 'next/image'; // Next.js Image component

export const metadata: Metadata = {
  title: "T-Shape Subject Recommender",
};

// Muni font for headings/titles
const muni = localFont({
    src: [
        { path: '../../public/fonts/WOFF/Muni-Light.woff', weight: '300', style: 'normal' },
        { path: '../../public/fonts/WOFF/Muni-Regular.woff', weight: '400', style: 'normal' },
        { path: '../../public/fonts/WOFF/Muni-Medium.woff', weight: '500', style: 'normal' },
        { path: '../../public/fonts/WOFF/Muni-Bold.woff', weight: '700', style: 'normal' },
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
    <html lang="en">
    <body className={`${muni.variable} font-sans antialiased`}>
        <TShapeProvider>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-100">
                <div className="flex items-center justify-between">

                    <div className="w-48 h-24 relative mt-2">
                        <Image
                            src="/seslab-logo/EN_logo_color.png"
                            alt="Left Logo"
                            fill
                            style={{ objectFit: 'contain' }}
                        />
                    </div>

                    <h1 className="text-4xl font-bold text-gray-900 font-muni text-center flex-1">
                        T-Shape Subject Recommender
                    </h1>

                    <div className="w-48 h-24 relative mt-2">
                        <Image
                            src="/muni-fi-logo.png"
                            alt="Right Logo"
                            fill
                            style={{ objectFit: 'contain' }}
                        />
                    </div>
                </div>

                <div className="text-center">
                    <p className="text-lg text-gray-600 max-w-2xl mx-auto font-sans mb-4">
                        Create your personalized T-shaped skill profile and get subject recommendations.
                    </p>
                </div>

                {children}
            </div>

        </TShapeProvider>
      </body>
    </html>
  );
}
