"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Header from "@/components/header"
import RouteLoader from "@/components/route-loader"

type CartItem = {
  id: string
  productId: string
  productName: string
  productImage: string
  productPrice: number
  quantity: number
}

export default function CheckoutPage() {
  const router = useRouter()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [userName, setUserName] = useState("")
  const [userEmail, setUserEmail] = useState("")
  const [promoCode, setPromoCode] = useState("")
  const [discount, setDiscount] = useState(0)
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showReceipt, setShowReceipt] = useState(false)
  const [receipt, setReceipt] = useState<any>(null)

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await fetch("/api/cart", { cache: "no-store" })
        const data = await res.json()
        if (data.success) {
          setCartItems(data.data.items || [])
          if (data.data.items.length === 0) {
            router.push("/cart")
          }
        }
      } catch {
        console.error("Failed to fetch cart")
      }
    }
    const fetchMe = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" })
        const data = await res.json()
        if (data?.user) {
          setUserName(data.user.name)
          setUserEmail(data.user.email)
        } else {
          router.push("/sign-in")
        }
      } catch {
        router.push("/sign-in")
      }
    }

    fetchCart()
    fetchMe()
  }, [router])

  if (cartItems.length === 0) {
    return <RouteLoader force />
  }

  const subtotal = cartItems.reduce((sum, item) => sum + (item.productPrice * item.quantity), 0)
  const taxes = Math.round(subtotal * 0.06)
  const total = subtotal + taxes - discount

  const handleApplyPromo = async () => {
    try {
      setError("")
      const res = await fetch("/api/promo/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: promoCode, subtotal }),
      })
      const data = await res.json()
      if (data.success) {
        setDiscount(data.data.discount)
      } else {
        setError(data.error || "Invalid promo code")
      }
    } catch (err) {
      setError("Failed to validate promo code")
    }
  }

  const handlePayment = async () => {
    if (!agreed || !userName || !userEmail) {
      setError("Please fill all fields and agree to terms")
      return
    }

    setLoading(true)
    try {
      // 1) Create Razorpay order (amount in paise)
      const orderRes = await fetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total * 100, currency: "INR", receipt: `cart_${Date.now().toString().slice(-6)}` }),
      })
      const orderData = await orderRes.json()
      if (!orderRes.ok || !orderData.success) {
        setError(orderData.error || "Payment initialization failed")
        setLoading(false)
        return
      }

      // 2) Load Razorpay script if not present
      if (!(window as any).Razorpay) {
        await new Promise<void>((resolve, reject) => {
          const s = document.createElement("script")
          s.src = "https://checkout.razorpay.com/v1/checkout.js"
          s.onload = () => resolve()
          s.onerror = () => reject(new Error("Razorpay SDK failed to load"))
          document.body.appendChild(s)
        })
      }

      // 3) Open Razorpay checkout
      const rzp = new (window as any).Razorpay({
        key: orderData.data.keyId,
        amount: orderData.data.amount,
        currency: orderData.data.currency,
        name: "buyIT",
        description: `Order for ${cartItems.length} item(s)`,
        order_id: orderData.data.orderId,
        prefill: { name: userName, email: userEmail },
        theme: { color: "#fcd34d" },
        handler: async (resp: any) => {
          try {
            // 4) Verify signature server-side
            const verifyRes = await fetch("/api/payments/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(resp),
            })
            const verifyData = await verifyRes.json()
            if (!verifyRes.ok || !verifyData.success) {
              setError("Payment verification failed")
              setLoading(false)
              return
            }

            // 5) Create order after successful payment
            const res = await fetch("/api/checkout", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                cartItems,
                name: userName,
                email: userEmail,
              }),
            })
            const data = await res.json()
            if (data.success) {
              setReceipt(data.data)
              setShowReceipt(true)
            } else {
              setError(data.error || "Order failed")
            }
          } catch (e: any) {
            setError(e?.message || "Payment failed")
          } finally {
            setLoading(false)
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false)
          },
        },
      })
      rzp.open()
    } catch (e: any) {
      setError(e?.message || "Failed to complete payment")
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-6 md:py-8">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-secondary mb-6 hover:text-primary"
        >
          <span>←</span>
          <span>Checkout</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
          <div className="lg:col-span-2">
            <div className="bg-gray-100 border border-border rounded-lg p-4 md:p-6">
              {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">{error}</div>}

              <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Name</label>
                  <input
                    type="text"
                    value={userName}
                    readOnly
                    className="w-full px-4 py-2 bg-gray-200 border border-border rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Email</label>
                  <input
                    type="email"
                    value={userEmail}
                    readOnly
                    className="w-full bg-gray-200 px-4 py-2 border border-border rounded-lg"
                  />
                </div>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">Promo code</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder="Enter promo code"
                    className="flex-1 bg-gray-200 px-4 py-2 border border-border rounded-lg"
                  />
                  <button
                    onClick={handleApplyPromo}
                    className="sm:w-auto w-full bg-secondary text-white px-6 py-2 rounded-lg font-semibold hover:bg-opacity-90 transition"
                  >
                    Apply
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="w-4 h-4"
                />
                <label htmlFor="terms" className="text-sm">
                  I agree to the terms and safety policy
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-gray-100 border border-border rounded-lg p-4 md:p-6 lg:sticky lg:top-8 mt-6 lg:mt-0">
              <h3 className="font-semibold mb-4">Order Summary</h3>
              <div className="space-y-2 mb-4 pb-4 border-b border-border">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-muted">{item.productName} x{item.quantity}</span>
                    <span className="font-semibold">₹{item.productPrice * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2 mb-6 pb-6 border-b border-border">
                <div className="flex justify-between">
                  <span className="text-muted">Subtotal</span>
                  <span className="font-semibold">₹{subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Taxes</span>
                  <span className="font-semibold">₹{taxes}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
              </div>

              <div className="flex justify-between mb-6">
                <span className="font-bold text-lg">Total</span>
                <span className="font-bold text-lg">₹{total}</span>
              </div>

              <button
                onClick={handlePayment}
                disabled={loading}
                className="w-full bg-primary text-secondary py-3 rounded-lg font-semibold hover:bg-primary-dark transition disabled:opacity-50"
              >
                {loading ? "Processing..." : "Pay and Confirm"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {showReceipt && receipt && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl text-white">✓</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">Order Confirmed!</h2>
              <p className="text-muted">Order Reference: {receipt.orderRef}</p>
            </div>

            <div className="space-y-3 mb-6 pb-6 border-b">
              {receipt.items.map((item: any, idx: number) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span>{item.productName} x{item.quantity}</span>
                  <span>₹{item.productPrice * item.quantity}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 mb-6">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>₹{receipt.subtotal}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Taxes</span>
                <span>₹{receipt.taxes}</span>
              </div>
              {receipt.discount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{receipt.discount}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-lg pt-2 border-t">
                <span>Total</span>
                <span>₹{receipt.total}</span>
              </div>
            </div>

            <div className="text-sm text-muted mb-4">
              <p>Order Date: {new Date(receipt.timestamp).toLocaleString()}</p>
            </div>

            <button
              onClick={() => {
                setShowReceipt(false)
                router.push("/")
              }}
              className="w-full bg-primary text-secondary py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </main>
  )
}
