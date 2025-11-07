"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Header from "@/components/header"
import RouteLoader from "@/components/route-loader"
import Image from "next/image"

type CartItem = {
  id: string
  productId: string
  productName: string
  productImage: string
  productPrice: number
  quantity: number
}

export default function CartPage() {
  const router = useRouter()
  const [cart, setCart] = useState<{ items: CartItem[]; total: number }>({ items: [], total: 0 })
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)

  useEffect(() => {
    loadCart()
  }, [])

  const loadCart = async () => {
    try {
      const res = await fetch("/api/cart", { cache: "no-store" })
      const data = await res.json()
      if (data.success) {
        setCart(data.data)
      }
    } catch (err) {
      console.error("Failed to load cart")
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return
    setUpdating(itemId)
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity: newQuantity }),
      })
      const data = await res.json()
      if (data.success) {
        await loadCart()
      } else {
        alert(data.error || "Failed to update quantity")
      }
    } catch (err) {
      alert("Failed to update quantity")
    } finally {
      setUpdating(null)
    }
  }

  const handleRemove = async (itemId: string) => {
    setRemoving(itemId)
    try {
      const res = await fetch(`/api/cart/${itemId}`, {
        method: "DELETE",
      })
      const data = await res.json()
      if (data.success) {
        await loadCart()
      } else {
        alert(data.error || "Failed to remove item")
      }
    } catch (err) {
      alert("Failed to remove item")
    } finally {
      setRemoving(null)
    }
  }

  const handleCheckout = () => {
    if (cart.items.length === 0) {
      alert("Cart is empty")
      return
    }
    router.push("/checkout")
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-background">
        <Header />
        <RouteLoader force />
      </main>
    )
  }

  const subtotal = cart.items.reduce((sum, item) => sum + (item.productPrice * item.quantity), 0)
  const taxes = Math.round(subtotal * 0.06)
  const total = subtotal + taxes

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-6">Shopping Cart</h1>
        {cart.items.length === 0 ? (
          <div className="bg-gray-100 border border-border rounded-lg p-6 text-center">
            <p className="text-muted mb-4">Your cart is empty</p>
            <button
              onClick={() => router.push("/")}
              className="bg-primary text-secondary px-6 py-2 rounded-lg font-semibold hover:bg-primary-dark transition"
            >
              Continue Shopping
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              {cart.items.map((item) => {
                const allowedHosts = [
                  "images.unsplash.com",
                  "unsplash.com",
                  "hebbkx1anhila5yf.public.blob.vercel-storage.com",
                  "public.blob.vercel-storage.com",
                ]
                let useNextImage = false
                try {
                  const u = new URL(item.productImage)
                  useNextImage = allowedHosts.includes(u.hostname)
                } catch {
                  useNextImage = false
                }

                return (
                  <div key={item.id} className="bg-gray-100 border border-border rounded-lg p-4 flex gap-4">
                    <div className="relative w-24 h-24 flex-shrink-0">
                      {useNextImage ? (
                        <Image src={item.productImage} alt={item.productName} fill className="object-cover rounded" />
                      ) : (
                        <img src={item.productImage} alt={item.productName} className="w-full h-full object-cover rounded" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg mb-1">{item.productName}</h3>
                      <p className="text-sm text-muted mb-2">₹{item.productPrice} each</p>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                            disabled={updating === item.id || item.quantity <= 1}
                            className="w-8 h-8 border border-border rounded flex items-center justify-center hover:bg-gray-200 disabled:opacity-50"
                          >
                            -
                          </button>
                          <span className="w-12 text-center">{item.quantity}</span>
                          <button
                            onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            disabled={updating === item.id}
                            className="w-8 h-8 border border-border rounded flex items-center justify-center hover:bg-gray-200 disabled:opacity-50"
                          >
                            +
                          </button>
                        </div>
                        <button
                          onClick={() => handleRemove(item.id)}
                          disabled={removing === item.id}
                          className="text-red-600 hover:text-red-700 text-sm disabled:opacity-50"
                        >
                          {removing === item.id ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">₹{item.productPrice * item.quantity}</p>
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="lg:col-span-1">
              <div className="bg-gray-100 border border-border rounded-lg p-6 sticky top-8">
                <h2 className="font-semibold text-lg mb-4">Order Summary</h2>
                <div className="space-y-2 mb-4 pb-4 border-b border-border">
                  <div className="flex justify-between">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-semibold">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted">Taxes</span>
                    <span className="font-semibold">₹{taxes}</span>
                  </div>
                </div>
                <div className="flex justify-between mb-6">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-lg">₹{total}</span>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full bg-primary text-secondary py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}

