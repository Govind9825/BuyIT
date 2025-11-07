import type React from "react"
import type { Metadata } from "next"
import { Geist } from "next/font/google"
import "./globals.css"
import RouteLoader from "@/components/route-loader"

const geistSans = Geist({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "buyIT - E-Commerce Shopping Cart",
  description: "Shop amazing products with easy checkout",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={`${geistSans.className} bg-background text-foreground`}>
        <RouteLoader />
        {children}
      </body>
    </html>
  )
}
