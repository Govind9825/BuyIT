import { connectToDatabase } from "@/lib/mongodb"
import { Cart } from "@/models/Cart"
import { Product } from "@/models/Product"
import { User } from "@/models/User"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"

export const runtime = "nodejs"

// GET /api/cart - Get cart items with total
export async function GET(request: Request) {
  try {
    const JWT_SECRET = process.env.JWT_SECRET || ""
    const cookie = (request as any).headers.get("cookie") || ""
    const token = cookie.split(";").find((c: string) => c.trim().startsWith("token="))?.split("=")?.[1]
    
    if (!token || !JWT_SECRET) {
      return Response.json({ success: true, data: { items: [], total: 0 } })
    }

    let payload: any
    try {
      payload = jwt.verify(token, JWT_SECRET)
    } catch {
      return Response.json({ success: true, data: { items: [], total: 0 } })
    }

    await connectToDatabase()
    const cartItems = await Cart.find({ userId: (payload as any).sub }).lean()
    
    const total = cartItems.reduce((sum, item) => sum + (item.productPrice * item.quantity), 0)
    
    return Response.json({ 
      success: true, 
      data: { 
        items: cartItems.map(item => ({
          id: String(item._id),
          productId: String(item.productId),
          productName: item.productName,
          productImage: item.productImage,
          productPrice: item.productPrice,
          quantity: item.quantity,
        })),
        total 
      } 
    })
  } catch (e: any) {
    console.error("Cart GET error", e?.message)
    return Response.json({ success: false, error: "Failed to fetch cart" }, { status: 500 })
  }
}

// POST /api/cart - Add item to cart
export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { productId, qty } = body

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

    if (!productId || !qty || qty < 1) {
      return Response.json({ success: false, error: "Missing required fields: productId and qty" }, { status: 400 })
    }

    await connectToDatabase()

    // Get product details
    let productDoc: any = null
    if (mongoose.Types.ObjectId.isValid(String(productId))) {
      productDoc = await Product.findById(productId).lean()
    }
    if (!productDoc) {
      return Response.json({ success: false, error: "Product not found" }, { status: 404 })
    }

    // Check stock availability
    if (productDoc.stock !== undefined && productDoc.stock < qty) {
      return Response.json({ success: false, error: "Insufficient stock" }, { status: 400 })
    }

    const userId = (payload as any).sub

    // Check if item already exists in cart
    const existingItem = await Cart.findOne({ userId, productId: productDoc._id })
    
    if (existingItem) {
      // Update quantity
      const newQuantity = existingItem.quantity + qty
      if (productDoc.stock !== undefined && productDoc.stock < newQuantity) {
        return Response.json({ success: false, error: "Insufficient stock" }, { status: 400 })
      }
      existingItem.quantity = newQuantity
      await existingItem.save()
      return Response.json({ success: true, data: existingItem })
    } else {
      // Create new cart item
      const cartItem = await Cart.create({
        userId,
        productId: productDoc._id,
        productName: productDoc.name,
        productImage: productDoc.image,
        productPrice: productDoc.price,
        quantity: qty,
      })
      return Response.json({ success: true, data: cartItem }, { status: 201 })
    }
  } catch (e: any) {
    console.error("Cart POST error", e?.message)
    return Response.json({ success: false, error: e?.message || "Failed to add to cart" }, { status: 500 })
  }
}

