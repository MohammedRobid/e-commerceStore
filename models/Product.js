const mongoose = require('mongoose');
const Joi = require('joi');  // وهي لعنل validate التحقق من مدخلات المستخدم
// Joi.objectId = require('joi-objectid')(Joi);

const ProductSchema = new mongoose.Schema({
    name: { // اسم المنتج
        type: String,
        required: true,
        trim: true,
    },
    category: { // وهو categoryId من جدول ال category او لربط جدول product بجدول category
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: "Category"
    },
    description: { // وصف المنتج
        type: String,
        required: true,
        trim: true,
    },
    price: { // سعر المنتج
        type: Number,
        require: true,
        minlength: 0,
    },
    stock: { // كمية المنتج
        type: Number,
        require: true,
        default: 0,
    },
    isFeatured: { // وهو المنتجات المميزه 
        type: Boolean,
        default: false,
    },
    discountPercent: { // وهو التخفيض من سعر المنتج
        type: String,
        default: false,
    },
    image: { // صورة المنتج
        type: String,
    },
}, { timestamps: true });

const Product = mongoose.model("Product", ProductSchema);

const objectIdPattern = /^[0-9a-fA-F]{24}$/;


// Validate Create Product
function validateCreateProduct(obj) {
    const schema = Joi.object({
        name: Joi.string().trim().required(),
        category: Joi.string().required(),
        description: Joi.string().trim().required(),
        price: Joi.number().min(0).required(),
        stock: Joi.number().min(0).required(),
        isFeatured: Joi.boolean(),
        discountPercent: Joi.string().optional(),
        image: Joi.string(),
    });
    return { error } = schema.validate(obj);
}

// Validate Update Product
function validateUpdateProduct(obj) {
    const schema = Joi.object({
        name: Joi.string().trim(),
        category: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional(),
        description: Joi.string().trim(),
        price: Joi.number().min(0),
        stock: Joi.number().min(0),
        isFeatured: Joi.boolean(),
        discountPercent: Joi.string(),
        image: Joi.string(),
    });
    return { error } = schema.validate(obj);
}
// Validate Update Product
/*function validateUpdateProduct(obj) {
    const schema = Joi.object({
        name: Joi.string().trim().optional(),
        category: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).optional()
            .messages({
                "string.pattern.base": `"category" must be a valid ObjectId`
            }),
        description: Joi.string().trim().optional(),
        price: Joi.number().min(0).optional(),
        stock: Joi.number().min(0).optional(),
        isFeatured: Joi.boolean().optional(),
        discountPercent: Joi.string().optional(),
        image: Joi.string().optional(),
    });

    return { 
        error: schema.validate(obj, { allowUnknown: false }).error, 
        schema 
    };
}*/

module.exports = {
    Product,
    validateCreateProduct,
    validateUpdateProduct
}
