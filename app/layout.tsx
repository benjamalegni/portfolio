import type React from "react"
import type { Metadata } from "next"
import { resume } from "@/data/resume"
import { PortfolioStartup } from "./intro/portfolio-startup"
import "./globals.css"

export const metadata: Metadata = {
  title: `Luka Malegni | ${resume.title}`,
  description: "Luka Malegni is an AI Product Engineer who builds voice and chat agents. Explore his work on conversational job search at Ray and other products.",
  metadataBase: new URL('https://malegni.com'),
}

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en">
      <body className="bg-black text-white antialiased">
        <PortfolioStartup title={resume.title}>{children}</PortfolioStartup>
      </body>
    </html>
  )
}
