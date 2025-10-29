const express = require("express");
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require("fs");
const asyncHandler = require("express-async-handler"); // عبارة عن مكتبة تعمل بدل ال try{}catch{}
const { verifyTokenAndAdmin } = require('../middlewares/verifyToken');
const { cookieAuth } = require('../middlewares/middleware');

const {
    Product,
    validateCreateProduct,
    validateUpdateProduct
} = require('../models/Product');

// التعامل مع الصور 
const storage = multer.diskStorage({
    // وهي عبارة عن الدالة التي تحدد مسار الصورة التي تجي من المستخدم واين نحفظها 
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../images/product"));
    },
    // وهي عبارة عن الدالة التي تحدد اسم الصورة
    filename: function (req, file, cb) {
        // new Date().toISOString() + file.originalname وهو عمل اسم جديد لكل صورة 
        cb(null, new Date().toISOString().replace(/:/g, "-") + file.originalname);
    }
});
const upload = multer({ storage: storage, limits: { fileSize: 5 * 1024 * 1024 } });



// get all Products
router.get("/getProducts", asyncHandler(
    async (req, res) => {
        const product = await Product.find()
            .populate("category", "name");
        // .populate("category", "name description isFeaturedCat");
        return res.json(product);
    }
));

// get Product by id
router.get("/:id", asyncHandler(
    async (req, res) => {
        const product = await Product.findById(req.params.id)
            .populate("category", "name");
        // .populate("category", "name description isFeaturedCat");
        if (!product) {
            return res.status(404).json({ message: "Product Not Found" });
        } else {
            return res.json(product);
        }
    }
));


// create Product
router.post("/createProduct", cookieAuth, upload.single('image'), asyncHandler(
    async (req, res) => {
        // const { error } = validateCreateProduct(req.body);
        // if (error) {
        //     return res.status(400).json({ message: error.details[0].message });
        // }
        const { name, category, description, price, stock } = req.body;
        if (!category || !description || !name || !price || !stock) {
            return res.status(400).json({ message: "The Failed ( name, category, description, price, stock) are required" })
        }

        const product = new Product({
            name: req.body.name,
            category: req.body.category,
            description: req.body.description,
            price: req.body.price,
            stock: req.body.stock,
            isFeatured: req.body.isFeatured,
            discountPercent: req.body.discountPercent,
            // image: req.body.image
            image: req.file?.filename,
        });
        const result = await product.save();
        res.status(201).json({ message: "product created successfully", product: result });
    }
));


// update product by id
// router.put("/updateProduct/:id", cookieAuth, asyncHandler(
router.put("/updateProduct/:id", upload.single('image'), asyncHandler(
    async (req, res) => {
        const product = await Product.findById(req.params.id).populate("category", "name");
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // تحديد الصورة الحالية أو الجديدة
        let updatedImage = product.image;
        if (req.file) {
            // حذف الصورة القديمة إن وجدت
            const oldImagePath = path.join(__dirname, "../images/product", product.image);
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath);
            }
            updatedImage = req.file.filename;
        }

        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, {
            $set: {
                name: req.body.name || product.name,
                category: req.body.category || product.category,
                description: req.body.description || product.description,
                price: req.body.price || product.price,
                stock: req.body.stock || product.stock,
                isFeatured: req.body.isFeatured || product.isFeatured,
                discountPercent: req.body.discountPercent || product.discountPercent,
                image: updatedImage
            }
        }, { new: true } // لإرجاع البيانات الجديدة
        ).populate("category", "name");


        res.json({
            message: "Product updated successfully",
            product: updatedProduct
        });
    }
));


// delete product by id
// router.delete("/deleteProduct/:id", cookieAuth, asyncHandler(
router.delete("/deleteProduct/:id", asyncHandler(
    async (req, res) => {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }

        // 🧹 حذف الصورة من المجلد
        if (product.image) {
            const imagePath = path.join(__dirname, "../images/product", product.image);
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
                console.log("🗑️ Deleted image:", imagePath);
            }
        }

        res.json({ message: "Product deleted successfully" });
    }
));



module.exports = router;