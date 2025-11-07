"use client"

import { useEffect, useState } from "react"
import { useSearchParams } from "next/navigation"
import ProductCard from "./product-card"
import RouteLoader from "@/components/route-loader"

type Product = {
  id?: number | string
  _id?: string
  name: string
  description: string
  image: string
  price: number
  category?: string
  stock?: number
}

export default function ProductGrid() {
  const [items, setItems] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const searchParams = useSearchParams()
  const q = (searchParams.get("q") || "").trim()

  useEffect(() => {
    const load = async () => {
      try {
        const url = q ? `/api/products?q=${encodeURIComponent(q)}` : "/api/products"
        let res = await fetch(url, { cache: "no-store" })
        let data = await res.json()
        if (!data.success || data.data.length === 0) {
          await fetch("/api/products/seed", { method: "POST" })
          res = await fetch(url, { cache: "no-store" })
          data = await res.json()
        }
        setItems(data.data || [])
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [q])

  if (loading) return <RouteLoader force />

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((product, idx) => (
        <ProductCard key={idx} product={product as any} />
      ))}
    </div>
  )
}

