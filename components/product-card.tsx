"use client"

import Link from "next/link"
import Image from "next/image"
import { useState } from "react"
import { useRouter } from "next/navigation"

type ProductLike = {
  id?: number | string
  _id?: string
  name: string
  description: string
  image: string
  price: number
  category?: string
  stock?: number
}

interface ProductCardProps { product: ProductLike }

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter()
  const [adding, setAdding] = useState(false)
  const src = product.image || "/placeholder.svg"
  const allowedHosts = [
    "images.unsplash.com",
    "unsplash.com",
    "hebbkx1anhila5yf.public.blob.vercel-storage.com",
    "public.blob.vercel-storage.com",
  ]
  let useNextImage = false
  try {
    const u = new URL(src)
    useNextImage = allowedHosts.includes(u.hostname)
  } catch {
    useNextImage = false
  }

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    
    setAdding(true)
    try {
      const productId = (product.id as any) ?? (product._id as any)
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, qty: 1 }),
      })
      const data = await res.json()
      if (data.success) {
        // Show success message or update cart icon
        alert("Added to cart!")
      } else {
        if (data.error === "Unauthorized") {
          router.push("/sign-in")
        } else {
          alert(data.error || "Failed to add to cart")
        }
      }
    } catch (err) {
      alert("Failed to add to cart")
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="rounded-lg overflow-hidden border border-border hover:shadow-md transition cursor-pointer bg-white">
      <Link href={`/product/${(product.id as any) ?? (product._id as any)}`}>
        <div className="relative h-48 w-full">
          {useNextImage ? (
            <Image src={src} alt={product.name} fill className="object-cover" />
          ) : (
            <img src={src} alt={product.name} className="h-full w-full object-cover" />
          )}
        </div>
      </Link>
      <div className="p-4 bg-gray-100">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="font-semibold text-lg text-foreground">{product.name}</h3>
          {product.category && (
            <span className="text-xs bg-gray-300 text-secondary px-2 py-0.5 rounded border border-border">
              {product.category}
            </span>
          )}
        </div>
        <div className="mb-3 rounded px-3 py-2">
          <p className="text-sm text-black line-clamp-2">{product.description}</p>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted leading-none mb-1">Price</p>
            <p className="font-bold text-foreground">₹{product.price}</p>
          </div>
          <span className="shrink-0">
            <button 
              onClick={handleAddToCart}
              disabled={adding}
              className="bg-primary text-secondary px-4 py-2 rounded font-semibold hover:bg-primary-dark transition text-sm disabled:opacity-50"
            >
              {adding ? "Adding..." : "Add to Cart"}
            </button>
          </span>
        </div>
      </div>
    </div>
  )
}

