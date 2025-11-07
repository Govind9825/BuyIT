import { connectToDatabase } from "@/lib/mongodb"
import { Product } from "@/models/Product"
import mongoose from "mongoose"

export async function GET(
  request: Request,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams
    await connectToDatabase()

    if (mongoose.Types.ObjectId.isValid(id)) {
      const product = await Product.findById(id).lean()
      if (!product) return Response.json({ success: false, error: "Product not found" }, { status: 404 })
      return Response.json({ success: true, data: product })
    }

    return Response.json({ success: false, error: "Invalid product ID" }, { status: 400 })
  } catch (e) {
    return Response.json({ success: false, error: "Failed to fetch product" }, { status: 500 })
  }
}

export async function PUT(
  request: Request,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams
    await connectToDatabase()
    const payload = await request.json()
    const updated = await Product.findByIdAndUpdate(id, { $set: payload }, { new: true })
    if (!updated) return Response.json({ success: false, error: "Product not found" }, { status: 404 })
    return Response.json({ success: true, data: updated })
  } catch (e: any) {
    return Response.json({ success: false, error: e?.message || "Failed to update product" }, { status: 500 })
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams
    await connectToDatabase()
    const product = await Product.findById(id)
    if (!product) return Response.json({ success: false, error: "Product not found" }, { status: 404 })
    await Product.deleteOne({ _id: id })
    return Response.json({ success: true })
  } catch (e: any) {
    return Response.json({ success: false, error: e?.message || "Failed to delete product" }, { status: 500 })
  }
}

