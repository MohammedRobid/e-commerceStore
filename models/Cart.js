const mongoose = require('mongoose');

// العناصر او المنتجات التي في السلة
const CartItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
    },
    quantity: {
        type: Number,
        required: true,
        min: 1,
        default: 1
    },
    price: {
        type: Number,
        required: true
    }
});

const CartSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    items: [CartItemSchema],
    totalAmount: { // وهو المجموع النهائي لجميع المنتجات
        type: Number,
        default: 0
    },
    totalItems: { // وهو مجموع المنتجات
        type: Number,
        default: 0
    }
}, { timestamps: true });

const Cart = mongoose.model("Cart", CartSchema);

module.exports = Cart;