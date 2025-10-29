const express = require("express");
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require("fs");
const asyncHandler = require("express-async-handler"); // عبارة عن مكتبة تعمل بدل ال try{}catch{}
const { verifyTokenAndAdmin } = require('../middlewares/verifyToken');
const { cookieAuth } = require('../middlewares/middleware');


const {
    Category,
    validateCreateCategory,
    validateUpdateCategory
} = require('../models/Category');


// التعامل مع الصور 
const storage = multer.diskStorage({
    // وهي عبارة عن الدالة التي تحدد مسار الصورة التي تجي من المستخدم واين نحفظها 
    destination: function (req, file, cb) {
        cb(null, path.join(__dirname, "../images/category"));
    },
    // وهي عبارة عن الدالة التي تحدد اسم الصورة
    filename: function (req, file, cb) {
        // new Date().toISOString() + file.originalname وهو عمل اسم جديد لكل صورة 
        cb(null, new Date().toISOString().replace(/:/g, "-") + file.originalname);
    }
});

const upload = multer({ storage: storage, limits: { fileSize: 5 * 1024 * 1024 } });



// get all categories
router.get("/getCategories", asyncHandler(
    async (req, res) => {
        const category = await Category.find();
        // res.status(200).json(category);
        return res.json(category);
    }
));

// get category by id
router.get("/:id", asyncHandler(
    async (req, res) => {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: "Category Not Found" });
        } else {
            // return res.status(200).json({ category });
            return res.json(category);
        }
    }
));


// create category
router.post("/createCategory", cookieAuth, upload.single('image'), asyncHandler(
    async (req, res) => {
        const { error } = validateCreateCategory(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        const category = new Category({
            name: req.body.name,
            description: req.body.description,
            isFeaturedCat: req.body.isFeaturedCat,
            // image: req.body.image,
            image: req.file?.filename,
        });
        const result = await category.save();
        res.status(201).json({ message: "category created successfully", category: result });
    }
));

// update category by id
// تعديل الفئة (التصنيف)
// router.put("/updateCategory/:id", cookieAuth, asyncHandler(
router.put("/updateCategory/:id", upload.single("image"), asyncHandler(
    async (req, res) => {
        const category = await Category.findById(req.params.id);
        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        // تحديد الصورة الحالية أو الجديدة
        let updatedImage = category.image;

        if (req.file) {
            // حذف الصورة القديمة إن وجدت
            const oldImagePath = path.join(__dirname, "../images/category", category.image);
            if (fs.existsSync(oldImagePath)) {
                fs.unlinkSync(oldImagePath);
            }
            updatedImage = req.file.filename;
        }

        // تحديث البيانات
        const updatedCategory = await Category.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    name: req.body.name || category.name,
                    description: req.body.description || category.description,
                    isFeaturedCat: req.body.isFeaturedCat ?? category.isFeaturedCat,
                    image: updatedImage
                }
            },
            { new: true } // لإرجاع البيانات الجديدة
        );

        res.status(200).json({
            message: "Category updated successfully",
            category: updatedCategory
        });
    }
));


// delete category by id
// router.delete("/deleteCategory/:id", cookieAuth, asyncHandler(
router.delete("/deleteCategory/:id", asyncHandler(async (req, res) => {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) {
        return res.status(404).json({ message: "Category not found" });
    }

    // 🧹 حذف الصورة من المجلد
    if (category.image) {
        const imagePath = path.join(__dirname, "../images/category", category.image);
        if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
            console.log("🗑️ Deleted image:", imagePath);
        }
    }

    res.json({ message: "Category deleted successfully" });
}));


module.exports = router;