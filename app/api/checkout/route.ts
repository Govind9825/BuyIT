import { connectToDatabase } from "@/lib/mongodb"
import { Order } from "@/models/Order"
import { Cart } from "@/models/Cart"
import { User } from "@/models/User"
import jwt from "jsonwebtoken"

export const runtime = "nodejs"

// POST /api/checkout - Create order from cart items
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { cartItems, name, email } = body

    const JWT_SECRET = process.env.JWT_SECRET || ""
    const cookie = (request as any).headers.get("cookie") || ""
    const token = cookie.split(";").find((c: string) => c.trim().startsWith("token="))?.split("=")?.[1]
    if (!token || !JWT_SECRET) {
      return Response.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    let payload: any
    try {
      payload = jwt.verify(token, JWT_SECRET)
    } catch {
      return Response.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      return Response.json({ success: false, error: "Cart is empty" }, { status: 400 })
    }

    await connectToDatabase()

    const user = await User.findById((payload as any).sub)
    if (!user) {
      return Response.json({ success: false, error: "User not found" }, { status: 404 })
    }

    // Calculate totals
    const subtotal = cartItems.reduce((sum: number, item: any) => sum + (item.productPrice * item.quantity), 0)
    const taxes = Math.round(subtotal * 0.06) // 6% tax
    const discount = 0 // Can be extended with promo codes
    const total = subtotal + taxes - discount

    // Generate order reference
    const orderRef = `ORD${Math.random().toString(36).substring(2, 6).toUpperCase()}${Date.now().toString().slice(-4)}`

    // Calculate delivery date (7 days from now)
    const deliveryDate = new Date()
    deliveryDate.setDate(deliveryDate.getDate() + 7)

    // Create order
    const order = await Order.create({
      userId: user._id,
      userName: name || user.name,
      userEmail: email || user.email,
      items: cartItems.map((item: any) => ({
        productId: item.productId,
        productName: item.productName,
        productImage: item.productImage,
        productPrice: item.productPrice,
        quantity: item.quantity,
      })),
      subtotal,
      taxes,
      discount,
      total,
      orderRef,
      status: "confirmed",
      deliveryDate,
    })

    // Clear cart after successful order
    await Cart.deleteMany({ userId: user._id })

    // Return mock receipt
    return Response.json({ 
      success: true, 
      data: {
        orderId: String(order._id),
        orderRef: order.orderRef,
        items: order.items,
        subtotal: order.subtotal,
        taxes: order.taxes,
        discount: order.discount,
        total: order.total,
        timestamp: order.createdAt,
      } 
    }, { status: 201 })
  } catch (e: any) {
    console.error("Checkout error", e?.message)
    return Response.json({ success: false, error: e?.message || "Failed to checkout" }, { status: 500 })
  }
}

