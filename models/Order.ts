import mongoose, { Schema, model, models } from "mongoose";

export interface IOrderItem {
  productId: mongoose.Types.ObjectId | string;
  productName: string;
  productImage: string;
  productPrice: number;
  quantity: number;
}

export interface IOrder {
  userId: mongoose.Types.ObjectId;
  userName: string;
  userEmail: string;
  items: IOrderItem[];
  subtotal: number;
  taxes: number;
  discount: number;
  total: number;
  orderRef: string;
  status: "pending" | "confirmed" | "cancelled" | "delivered";
  deliveryDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  productId: { type: Schema.Types.ObjectId, required: true },
  productName: { type: String, required: true },
  productImage: { type: String, required: true },
  productPrice: { type: Number, required: true },
  quantity: { type: Number, required: true },
}, { _id: false });

const OrderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true, index: true },
    items: { type: [OrderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    taxes: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    orderRef: { type: String, required: true, unique: true },
    status: { type: String, enum: ["pending", "confirmed", "cancelled", "delivered"], default: "pending", index: true },
    deliveryDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export const Order = models.Order || model<IOrder>("Order", OrderSchema);

