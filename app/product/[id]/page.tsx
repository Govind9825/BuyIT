"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Header from "@/components/header"
import RouteLoader from "@/components/route-loader"
import Image from "next/image"

interface Product {
  id: string | number
  _id?: string
  name: string
  description: string
  image: string
  price: number
  category?: string
  stock?: number
}

export default function ProductPage() {
  const params = useParams()
  const router = useRouter()
  const idParam = params.id as string

  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [adding, setAdding] = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await fetch(`/api/products/${idParam}`, { cache: "no-store" })
        const data = await res.json()
        if (data.success) {
          const prod = data.data
          setProduct({ ...(prod as any), id: (prod as any)._id ?? idParam })
        }
      } catch (error) {
        console.error("Failed to fetch product:", error)
      } finally {
        setLoading(false)
      }
    })()
  }, [idParam])

  if (loading) return <RouteLoader force />
  if (!product) return <div className="text-center py-8">Product not found</div>

  const imageSrc = product.image || "/placeholder.svg"
  const allowedHosts = [
    "images.unsplash.com",
    "unsplash.com",
    "hebbkx1anhila5yf.public.blob.vercel-storage.com",
    "public.blob.vercel-storage.com",
  ]
  let useNextImage = false
  try {
    const u = new URL(imageSrc as string)
    useNextImage = allowedHosts.includes(u.hostname)
  } catch {
    useNextImage = false
  }

  const handleAddToCart = async () => {
    setAdding(true)
    try {
      const productId = product.id
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, qty: quantity }),
      })
      const data = await res.json()
      if (data.success) {
        alert("Added to cart!")
        router.push("/cart")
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

  const maxQuantity = product.stock !== undefined ? product.stock : 100

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-secondary mb-6 hover:text-primary"
        >
          <span>←</span>
          <span>Back</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="sticky top-20">
            <div className="relative h-96 w-full rounded-lg overflow-hidden">
              {useNextImage ? (
                <Image src={imageSrc} alt={product.name} fill className="object-cover" />
              ) : (
                <img src={imageSrc} alt={product.name} className="h-full w-full object-cover" />
              )}
            </div>
          </div>

          <div>
            <div className="mb-4">
              {product.category && (
                <span className="text-xs bg-gray-300 text-secondary px-2 py-1 rounded border border-border mb-2 inline-block">
                  {product.category}
                </span>
              )}
              <h1 className="text-3xl font-bold text-foreground mb-2">{product.name}</h1>
              <p className="text-2xl font-bold text-primary mb-4">₹{product.price}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-foreground bg-gray-100 p-3 rounded-lg">{product.description}</p>
            </div>

            {product.stock !== undefined && (
              <div className="mb-4">
                <p className="text-sm text-muted">
                  {product.stock > 0 ? `${product.stock} in stock` : "Out of stock"}
                </p>
              </div>
            )}

            <div className="mb-4">
              <p className="text-sm text-muted mb-2">Quantity</p>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-8 h-8 border border-border rounded hover:bg-gray-100"
                >
                  −
                </button>
                <span className="font-bold w-12 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(Math.min(quantity + 1, maxQuantity))}
                  disabled={quantity >= maxQuantity}
                  className="w-8 h-8 border border-border rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={adding || (product.stock !== undefined && product.stock === 0)}
              className="w-full bg-primary text-secondary py-3 rounded-lg font-semibold hover:bg-primary-dark transition disabled:opacity-50"
            >
              {adding ? "Adding..." : product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}

