const mongoose = require('mongoose');

// تفاصيل الطلب
const OrderItemSchema = new mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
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
    },
    SubTotal: {
        type: Number,
        required: true
    }
});


const OrderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    items: [OrderItemSchema],
    status: {
        type: String,
        enum: ['Pending', 'Paid', 'Shipped', 'Delivered', 'Cancelled'],
        default: "Cancelled",
    },
    paymentMethod: { // وهو طريقة الدفع
        type: String,
    },
    totalAmount: { // وهو المجموع النهائي لجميع المنتجات
        type: Number,
        default: 0
    },
    totalItems: { // وهو مجموع المنتجات
        type: Number,
        default: 0
    },
    address: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Address"
    },
}, { timestamps: true });

const Order = mongoose.model('Order', OrderSchema);


module.exports = Order;