import { connectToDatabase } from "@/lib/mongodb"
import { Product } from "@/models/Product"

export async function POST() {
  try {
    await connectToDatabase()
    
    const products = [
      {
        name: "Wireless Bluetooth Headphones",
        description: "Premium noise-cancelling headphones with 30-hour battery life and superior sound quality.",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
        price: 2999,
        category: "Electronics",
        stock: 50,
      },
      {
        name: "Smart Watch Pro",
        description: "Fitness tracking, heart rate monitor, and smartphone notifications on your wrist.",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
        price: 8999,
        category: "Electronics",
        stock: 30,
      },
      {
        name: "Leather Backpack",
        description: "Durable genuine leather backpack with multiple compartments and laptop sleeve.",
        image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
        price: 2499,
        category: "Fashion",
        stock: 40,
      },
      {
        name: "Coffee Maker Deluxe",
        description: "Programmable coffee maker with thermal carafe and auto-shutoff feature.",
        image: "https://images.unsplash.com/photo-1517668808823-f8c76b4c8e3a?w=800&q=80",
        price: 3499,
        category: "Home & Kitchen",
        stock: 25,
      },
      {
        name: "Yoga Mat Premium",
        description: "Non-slip, eco-friendly yoga mat with carrying strap and alignment lines.",
        image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800&q=80",
        price: 1299,
        category: "Sports",
        stock: 60,
      },
      {
        name: "Wireless Mouse",
        description: "Ergonomic wireless mouse with precision tracking and long battery life.",
        image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=800&q=80",
        price: 799,
        category: "Electronics",
        stock: 100,
      },
      {
        name: "Running Shoes",
        description: "Lightweight running shoes with cushioned sole and breathable mesh upper.",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&q=80",
        price: 4499,
        category: "Sports",
        stock: 35,
      },
      {
        name: "Desk Lamp LED",
        description: "Adjustable LED desk lamp with touch control and multiple brightness levels.",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
        price: 1499,
        category: "Home & Kitchen",
        stock: 45,
      },
    ]

    // Check if products already exist
    const existingCount = await Product.countDocuments()
    if (existingCount > 0) {
      return Response.json({ success: true, message: "Products already seeded", count: existingCount })
    }

    // Insert products
    const created = await Product.insertMany(products)
    return Response.json({ success: true, data: created, count: created.length })
  } catch (e: any) {
    console.error("Seed error", e?.message)
    return Response.json({ success: false, error: "Failed to seed products" }, { status: 500 })
  }
}

