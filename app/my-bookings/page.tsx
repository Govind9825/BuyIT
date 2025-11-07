"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/header";

type OrderItem = {
  productName: string;
  quantity: number;
  productPrice: number;
}

type Order = {
  id: string;
  orderRef: string;
  items: OrderItem[];
  total: number;
  status: "pending" | "confirmed" | "cancelled" | "delivered";
  deliveryDate: string;
  createdAt: string;
};

export default function MyBookingsPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelledOrder, setCancelledOrder] = useState<{ orderRef: string; total: number } | null>(null);

  const loadOrders = async () => {
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.success) setOrders(data.data || []);
    } catch (err) {
      console.error("Failed to load orders", err);
    }
  };

  useEffect(() => {
    loadOrders().finally(() => setLoading(false));
  }, []);

  const handleCancel = async (orderId: string, orderTotal: number) => {
    setCancellingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}?action=cancel`, { method: "PATCH" });
      const data = await res.json();
      if (res.ok && data.success) {
        await loadOrders();
        setCancelledOrder({ orderRef: data.data.orderRef, total: orderTotal });
        setShowCancelModal(true);
      } else {
        alert(data.error || "Failed to cancel order");
      }
    } catch (err) {
      alert("Failed to cancel order");
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownloadInvoice = (orderId: string) => {
    window.open(`/api/orders/${orderId}/invoice`, '_blank');
  };

  return (
    <main className="min-h-screen bg-background">
      <Header />
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-semibold mb-6">My Orders</h1>
        {loading ? (
          <p>Loading...</p>
        ) : orders.length === 0 ? (
          <div className="bg-gray-100 border border-border rounded-lg p-6 text-center">No orders yet.</div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const orderDate = new Date(order.createdAt);
              // Calculate delivery date: 7 days from order date, or use stored deliveryDate
              const deliveryDate = order.deliveryDate 
                ? new Date(order.deliveryDate)
                : (() => {
                    const date = new Date(order.createdAt);
                    date.setDate(date.getDate() + 7);
                    return date;
                  })();
              const now = new Date();
              const canCancel = order.status !== "cancelled" && order.status !== "delivered" && now < deliveryDate;
              const isDelivered = order.status === "delivered" || now >= deliveryDate;
              
              return (
                <div key={order.id} className="bg-gray-100 border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="font-semibold text-foreground">Order #{order.orderRef}</div>
                      <div className="text-xs text-muted">Placed on {orderDate.toLocaleDateString()} at {orderDate.toLocaleTimeString()}</div>
                      <div className="text-xs text-muted mt-1">
                        Expected delivery: {deliveryDate.toLocaleDateString()}
                      </div>
                      {order.status === "cancelled" && <div className="text-xs mt-1 text-red-600 font-semibold">Cancelled</div>}
                      {order.status === "pending" && <div className="text-xs mt-1 text-yellow-600 font-semibold">Pending</div>}
                      {order.status === "confirmed" && <div className="text-xs mt-1 text-blue-600 font-semibold">Confirmed</div>}
                      {isDelivered && <div className="text-xs mt-1 text-green-600 font-semibold">Delivered</div>}
                    </div>
                    <div className="font-bold text-lg">₹{order.total}</div>
                  </div>
                  <div className="space-y-2 pt-3 border-t border-border mb-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-sm">
                        <span className="text-muted">{item.productName} x{item.quantity}</span>
                        <span>₹{item.productPrice * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 pt-3 border-t border-border">
                    <button
                      onClick={() => handleDownloadInvoice(order.id)}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm font-semibold"
                    >
                      Download Invoice
                    </button>
                    {canCancel && (
                      <button
                        onClick={() => handleCancel(order.id, order.total)}
                        disabled={cancellingId === order.id}
                        className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition text-sm font-semibold disabled:opacity-50"
                      >
                        {cancellingId === order.id ? "Cancelling..." : "Cancel Order"}
                      </button>
                    )}
                    {!canCancel && order.status !== "cancelled" && (
                      <div className="flex-1 px-4 py-2 bg-gray-300 text-gray-600 rounded text-sm font-semibold text-center">
                        {isDelivered ? "Delivered" : "Cannot Cancel"}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showCancelModal && cancelledOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-3xl text-white">✓</span>
              </div>
              <h2 className="text-2xl font-bold mb-2">Order Cancelled</h2>
              <p className="text-muted">Order Reference: {cancelledOrder.orderRef}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="flex justify-between items-center mb-3">
                <span className="font-semibold">Refund Amount:</span>
                <span className="font-bold text-lg text-green-600">₹{cancelledOrder.total}</span>
              </div>
              <div className="text-sm text-muted border-t pt-3 mt-3">
                <p className="font-semibold mb-2">Refund Information:</p>
                <p>The refund amount of ₹{cancelledOrder.total} will be processed and returned to your original payment method within <strong>6-7 working days</strong> from the date of cancellation.</p>
                <p className="mt-2 text-xs">
                  Cancellation Date: {new Date().toLocaleDateString()}
                </p>
                <p className="mt-1 text-xs">
                  Expected Refund Date: {(() => {
                    const refundDate = new Date();
                    let workingDays = 0;
                    while (workingDays < 7) {
                      refundDate.setDate(refundDate.getDate() + 1);
                      // Skip weekends (Saturday = 6, Sunday = 0)
                      if (refundDate.getDay() !== 0 && refundDate.getDay() !== 6) {
                        workingDays++;
                      }
                    }
                    return refundDate.toLocaleDateString();
                  })()}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                setShowCancelModal(false);
                setCancelledOrder(null);
              }}
              className="w-full bg-primary text-secondary py-3 rounded-lg font-semibold hover:bg-primary-dark transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </main>
  );
}


