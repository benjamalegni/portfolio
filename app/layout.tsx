import type React from "react"
import type { Metadata } from "next"
import { resume } from "@/data/resume"
import { PortfolioStartup } from "./intro/portfolio-startup"
import "./globals.css"

export const metadata: Metadata = {
  title: `Luka Malegni | ${resume.title}`,
  description: "Explore Luka Malegni’s work as an AI Product Engineer across web and mobile apps, conversational AI, restaurant ordering systems, and access management.",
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
