import { connectToDatabase } from "@/lib/mongodb"
import { Order } from "@/models/Order"
import jwt from "jsonwebtoken"

export const runtime = "nodejs"

// GET /api/orders - Get user orders
export async function GET(request: Request) {
  try {
    const JWT_SECRET = process.env.JWT_SECRET || ""
    const cookie = (request as any).headers.get("cookie") || ""
    const token = cookie.split(";").find((c: string) => c.trim().startsWith("token="))?.split("=")?.[1]
    if (!token || !JWT_SECRET) {
      return Response.json({ success: true, data: [] })
    }
    let payload: any
    try {
      payload = jwt.verify(token, JWT_SECRET)
    } catch {
      return Response.json({ success: true, data: [] })
    }
    await connectToDatabase()
    
    // Auto-update orders to delivered if delivery date has passed
    const now = new Date()
    await Order.updateMany(
      { 
        userId: (payload as any).sub,
        status: { $in: ["pending", "confirmed"] },
        deliveryDate: { $lte: now }
      },
      { $set: { status: "delivered" } }
    )
    
    const orders = await Order.find({ userId: (payload as any).sub }).sort({ createdAt: -1 }).lean()
    
    // Update orders without deliveryDate (backfill for old orders)
    const ordersToUpdate = orders.filter((o: any) => !o.deliveryDate)
    if (ordersToUpdate.length > 0) {
      for (const order of ordersToUpdate) {
        const deliveryDate = new Date(order.createdAt)
        deliveryDate.setDate(deliveryDate.getDate() + 7)
        await Order.updateOne({ _id: order._id }, { $set: { deliveryDate } })
      }
      // Re-fetch orders after update
      const updatedOrders = await Order.find({ userId: (payload as any).sub }).sort({ createdAt: -1 }).lean()
      return Response.json({ 
        success: true, 
        data: updatedOrders.map((o: any) => ({
          id: String(o._id),
          orderRef: o.orderRef,
          items: o.items,
          subtotal: o.subtotal,
          taxes: o.taxes,
          discount: o.discount,
          total: o.total,
          status: o.status,
          deliveryDate: o.deliveryDate ? new Date(o.deliveryDate).toISOString() : null,
          createdAt: o.createdAt,
        })) 
      })
    }
    
    return Response.json({ 
      success: true, 
      data: orders.map((o: any) => ({
        id: String(o._id),
        orderRef: o.orderRef,
        items: o.items,
        subtotal: o.subtotal,
        taxes: o.taxes,
        discount: o.discount,
        total: o.total,
        status: o.status,
        deliveryDate: o.deliveryDate ? new Date(o.deliveryDate).toISOString() : null,
        createdAt: o.createdAt,
      })) 
    })
  } catch {
    return Response.json({ success: false, error: "Failed to fetch orders" }, { status: 500 })
  }
}

