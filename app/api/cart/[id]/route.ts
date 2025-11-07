import { connectToDatabase } from "@/lib/mongodb"
import { Cart } from "@/models/Cart"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"

export const runtime = "nodejs"

// DELETE /api/cart/:id - Remove item from cart
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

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
      return Response.json({ success: false, error: "Invalid cart item ID" }, { status: 400 })
    }

    const userId = (payload as any).sub
    const cartItem = await Cart.findOne({ _id: id, userId })
    
    if (!cartItem) {
      return Response.json({ success: false, error: "Cart item not found" }, { status: 404 })
    }

    await Cart.deleteOne({ _id: id, userId })
    return Response.json({ success: true })
  } catch (e: any) {
    console.error("Cart DELETE error", e?.message)
    return Response.json({ success: false, error: "Failed to remove from cart" }, { status: 500 })
  }
}

// PUT /api/cart/:id - Update cart item quantity
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { quantity } = body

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

    if (!quantity || quantity < 1) {
      return Response.json({ success: false, error: "Invalid quantity" }, { status: 400 })
    }

    await connectToDatabase()

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json({ success: false, error: "Invalid cart item ID" }, { status: 400 })
    }

    const userId = (payload as any).sub
    const cartItem = await Cart.findOne({ _id: id, userId })
    
    if (!cartItem) {
      return Response.json({ success: false, error: "Cart item not found" }, { status: 404 })
    }

    cartItem.quantity = quantity
    await cartItem.save()

    return Response.json({ success: true, data: cartItem })
  } catch (e: any) {
    console.error("Cart PUT error", e?.message)
    return Response.json({ success: false, error: "Failed to update cart" }, { status: 500 })
  }
}

