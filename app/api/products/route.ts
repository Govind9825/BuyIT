import { connectToDatabase } from "@/lib/mongodb"
import { Product } from "@/models/Product"

export async function GET(request: Request) {
  try {
    await connectToDatabase()
    const { searchParams } = new URL(request.url)
    const q = (searchParams.get("q") || "").trim()
    const where = q
      ? {
          $or: [
            { name: { $regex: q, $options: "i" } },
            { description: { $regex: q, $options: "i" } },
            { category: { $regex: q, $options: "i" } },
          ],
        }
      : {}
    const products = await Product.find(where).sort({ createdAt: -1 }).lean()
    return Response.json({ success: true, data: products })
  } catch {
    return Response.json({ success: false, error: "Failed to fetch products" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    await connectToDatabase()
    const body = await request.json()
    const exists = await Product.findOne({ name: body.name })
    if (exists) return Response.json({ success: true, data: exists })

    const created = await Product.create({ ...body, stock: body.stock || 100 })
    return Response.json({ success: true, data: created })
  } catch (e) {
    return Response.json({ success: false, error: "Failed to create product" }, { status: 500 })
  }
}

