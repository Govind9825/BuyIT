import { connectToDatabase } from "@/lib/mongodb"
import { Order } from "@/models/Order"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"

export const runtime = "nodejs"

// PATCH /api/orders/:id?action=cancel - Cancel an order
export async function PATCH(
  request: Request,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams

    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action")

    if (action === "cancel") {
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

      await connectToDatabase()

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return Response.json({ success: false, error: "Invalid order ID" }, { status: 400 })
      }

      const userId = (payload as any).sub
      const order = await Order.findOne({ _id: id, userId })
      
      if (!order) {
        return Response.json({ success: false, error: "Order not found" }, { status: 404 })
      }

      // Check if order is already cancelled or delivered
      if (order.status === "cancelled") {
        return Response.json({ success: false, error: "Order is already cancelled" }, { status: 400 })
      }

      if (order.status === "delivered") {
        return Response.json({ success: false, error: "Cannot cancel delivered order" }, { status: 400 })
      }

      // Check if delivery date has passed
      const now = new Date()
      const deliveryDate = new Date(order.deliveryDate)
      if (now >= deliveryDate) {
        return Response.json({ success: false, error: "Cannot cancel order after delivery date" }, { status: 400 })
      }

      // Update order status to cancelled
      order.status = "cancelled"
      await order.save()

      return Response.json({ success: true, data: { orderId: String(order._id), orderRef: order.orderRef } })
    }

    return Response.json({ success: false, error: "Invalid action" }, { status: 400 })
  } catch (e: any) {
    console.error("Cancel order error", e?.message)
    return Response.json({ success: false, error: e?.message || "Failed to cancel order" }, { status: 500 })
  }
}

