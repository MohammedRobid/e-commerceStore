const express = require("express");
const router = express.Router();
const asyncHandler = require("express-async-handler"); // عبارة عن مكتبة تعمل بدل ال try{}catch{}
const { Product } = require('../models/Product');
const Cart = require('../models/Cart');
const { verifyTokenAndAuthorization } = require('../middlewares/verifyToken');
const { cookieAuth } = require('../middlewares/middleware');


// وهو جلب جميع المنتجات التي في السلة
router.get("/", cookieAuth, asyncHandler(
    async (req, res) => {
        let cart = await Cart.findOne({ user: req.user.id })
            .populate({
                path: "items.product",
                select: "name description price discountPercent image stock category",
                populate: { path: "category", select: "name" } // populate الفئة داخل المنتج
            });

        if (!cart) {
            cart = new Cart({ user: req.user.id, items: [] });
            await cart.save();
        }
        return res.status(200).json({
            success: true,
            message: "Cart retrieved successfully",
            cart,
        });
    }
));

// وهو اضافة منتج الى السلة
router.post("/add", cookieAuth, asyncHandler(
    async (req, res) => {
        const { productId } = req.body;

        const product = await Product.findById(productId);

        let cart = await Cart.findOne({ user: req.user.id })
            .populate({
                path: "items.product",
                select: "name description price discountPercent image stock category",
                populate: { path: "category", select: "name" } // populate الفئة داخل المنتج
            });

        if (!cart) {
            cart = new Cart({ user: req.user.id, items: [] });
        }

        const itemIndex = cart.items.findIndex(it => (it.product._id ?
            it.product._id.toString() : it.product.toString()) === productId);

        if (itemIndex > -1) {
            cart.items[itemIndex].quantity += 1;
        } else {
            cart.items.push({ product: productId, price: product.price, quantity: 1 });
        }
        product.stock -= 1; // وهو ننقص من الكمية التي هي مخزنه في قاعدة البيانات
        await product.save()

        // وهو تحديث العملة او تحديث قيمة المنتجات الموجودة داخل السلة
        cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
        cart.totalAmount = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

        await cart.save()

        const populatedCart = await Cart.findById(cart._id)
            .populate({
                path: "items.product",
                select: "name description price discountPercent image stock category",
                populate: { path: "category", select: "name" } // populate الفئة داخل المنتج
            });

        return res.json({ success: true, cart: populatedCart });
    }
));


// وهو التعديل على المنتجات التي في السلة
router.put("/update", cookieAuth, asyncHandler(async (req, res) => {
    const { productId, quantity } = req.body;

    let cart = await Cart.findOne({ user: req.user.id })
        .populate({
            path: "items.product",
            select: "name description price discountPercent image stock category",
            populate: { path: "category", select: "name" } // populate الفئة داخل المنتج
        });

    if (!cart) return res.status(404).json({ message: "Cart not found" });
    // وهي عملية تحقق بين الايدي البوك الذي في قاعدة البيانات مع ايدي البون الذي ارسلة المستخدم
    const item = cart.items.find(it => it.product._id.toString() === productId);
    if (!item) return res.status(404).json({ message: "Item not found in cart" });
    // وهانه تجلب البوك ايدي الذي عم يختارة المستخدم
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });
    // وهانه يحسب الفرق بين ال quantitay الذي عم يختارها المستخدم مع ال quantitay الذي في قاعدة البيانات
    const diff = quantity - item.quantity;
    // يقارن بين ال quantitay وال stock
    if (diff > 0) {
        // بحال ان ال stock اقل من القية التي عم يختارها المستخدم
        if (product.stock < diff)
            return res.status(400).json({ message: "Not enough stock" });
        product.stock -= diff; // هذا بحال زادة الكمية
    } else {
        product.stock += Math.abs(diff);  // هذا بحال نقصة الكمية
    }

    if (quantity <= 0) {
        cart.items = cart.items.filter(it => it.product._id.toString() !== productId);
    } else {
        item.quantity = quantity;
    }

    await product.save();
    // وهو تحديث العملة او تحديث قيمة المنتجات الموجودة داخل السلة
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalAmount = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    await cart.save();
    // وهو يحصل على تفاصيل ال cart ويعمل لها populate
    const populatedCart = await Cart.findById(cart._id)
        .populate({
            path: "items.product",
            select: "name description price discountPercent image stock category",
            populate: { path: "category", select: "name" } // populate الفئة داخل المنتج
        });

    return res.json({ success: true, cart: populatedCart });
}));


// وهو حذف منتج من السلة
router.delete("/remove/:productId", cookieAuth, asyncHandler(async (req, res) => {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const itemIndex = cart.items.findIndex(it => it.product.toString() === productId);
    if (itemIndex === -1) return res.status(404).json({ message: "Item not found in cart" });

    const item = cart.items[itemIndex];
    const product = await Product.findById(productId);

    if (product) {
        product.stock += item.quantity; // ✅ تصحيح
        await product.save();
    }

    cart.items.splice(itemIndex, 1);

    // ✅ تحديث المجاميع
    cart.totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
    cart.totalAmount = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    await cart.save();

    const populatedCart = await Cart.findById(cart._id)
        .populate({
            path: "items.product",
            select: "name description price discountPercent image stock category",
            populate: { path: "category", select: "name" } // populate الفئة داخل المنتج
        });

    res.json({ success: true, cart: populatedCart });
}));



module.exports = router;