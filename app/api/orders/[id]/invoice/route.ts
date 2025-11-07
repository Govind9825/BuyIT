import { connectToDatabase } from "@/lib/mongodb"
import { Order } from "@/models/Order"
import mongoose from "mongoose"
import jwt from "jsonwebtoken"

export const runtime = "nodejs"

// GET /api/orders/:id/invoice - Download invoice as PDF (returns JSON for now, can be extended to generate PDF)
export async function GET(
  request: Request,
  { params }: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const resolvedParams = params instanceof Promise ? await params : params
    const { id } = resolvedParams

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
    const order = await Order.findOne({ _id: id, userId }).lean()
    
    if (!order) {
      return Response.json({ success: false, error: "Order not found" }, { status: 404 })
    }

    // Generate invoice HTML
    const invoiceHTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Invoice - ${order.orderRef}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; }
    .header { border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
    .company { font-size: 24px; font-weight: bold; margin-bottom: 10px; }
    .invoice-details { display: flex; justify-content: space-between; margin-bottom: 30px; }
    .details-left, .details-right { flex: 1; }
    .details-right { text-align: right; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
    th, td { padding: 12px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background-color: #f2f2f2; font-weight: bold; }
    .total-row { font-weight: bold; font-size: 18px; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #333; text-align: center; color: #666; }
  </style>
</head>
<body>
  <div class="header">
    <div class="company">buyIT</div>
    <div>Invoice</div>
  </div>
  
  <div class="invoice-details">
    <div class="details-left">
      <p><strong>Bill To:</strong></p>
      <p>${order.userName}</p>
      <p>${order.userEmail}</p>
    </div>
    <div class="details-right">
      <p><strong>Order Number:</strong> ${order.orderRef}</p>
      <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
      <p><strong>Delivery Date:</strong> ${new Date(order.deliveryDate).toLocaleDateString()}</p>
      <p><strong>Status:</strong> ${order.status.toUpperCase()}</p>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>Product</th>
        <th>Quantity</th>
        <th>Unit Price</th>
        <th>Total</th>
      </tr>
    </thead>
    <tbody>
      ${order.items.map((item: any) => `
        <tr>
          <td>${item.productName}</td>
          <td>${item.quantity}</td>
          <td>₹${item.productPrice}</td>
          <td>₹${item.productPrice * item.quantity}</td>
        </tr>
      `).join('')}
    </tbody>
    <tfoot>
      <tr>
        <td colspan="3" style="text-align: right;"><strong>Subtotal:</strong></td>
        <td><strong>₹${order.subtotal}</strong></td>
      </tr>
      <tr>
        <td colspan="3" style="text-align: right;"><strong>Taxes:</strong></td>
        <td><strong>₹${order.taxes}</strong></td>
      </tr>
      ${order.discount > 0 ? `
      <tr>
        <td colspan="3" style="text-align: right;"><strong>Discount:</strong></td>
        <td><strong>-₹${order.discount}</strong></td>
      </tr>
      ` : ''}
      <tr class="total-row">
        <td colspan="3" style="text-align: right;"><strong>Total:</strong></td>
        <td><strong>₹${order.total}</strong></td>
      </tr>
    </tfoot>
  </table>

  <div class="footer">
    <p>Thank you for your business!</p>
    <p>buyIT - Your trusted shopping partner</p>
  </div>
</body>
</html>
    `

    // Return HTML that can be printed or saved as PDF
    return new Response(invoiceHTML, {
      headers: {
        'Content-Type': 'text/html',
        'Content-Disposition': `attachment; filename="invoice-${order.orderRef}.html"`,
      },
    })
  } catch (e: any) {
    console.error("Invoice error", e?.message)
    return Response.json({ success: false, error: "Failed to generate invoice" }, { status: 500 })
  }
}

