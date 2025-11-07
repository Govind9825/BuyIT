import mongoose, { Schema, model, models } from "mongoose";

export interface ICartItem {
  userId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId | string;
  productName: string;
  productImage: string;
  productPrice: number;
  quantity: number;
  createdAt: Date;
  updatedAt: Date;
}

const CartItemSchema = new Schema<ICartItem>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    productId: { type: Schema.Types.ObjectId, required: true },
    productName: { type: String, required: true },
    productImage: { type: String, required: true },
    productPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

// Compound index to ensure one cart item per user-product combination
CartItemSchema.index({ userId: 1, productId: 1 }, { unique: true });

export const Cart = models.Cart || model<ICartItem>("Cart", CartItemSchema);

