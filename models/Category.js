const mongoose = require('mongoose');
const Joi = require('joi');  // وهي لعنل validate التحقق من مدخلات المستخدم

const CategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
    },
    description: { // وصف المنتج
        type: String,
        // required: true,
        trim: true,
    },
    isFeaturedCat: { // وهو الفئات او الاقسام المميزه 
        type: Boolean,
        default: false,
    },
    image: {
        type: String,
    }
}, { timestamps: true });


const Category = mongoose.model("Category", CategorySchema);


// Validate Create Category
function validateCreateCategory(obj) {
    const schema = Joi.object({
        name: Joi.string().trim().required(),
        description: Joi.string().trim(),
        isFeaturedCat: Joi.boolean(),
        image: Joi.string(),
    });
    return { error } = schema.validate(obj);
}

// Validate Update Category
function validateUpdateCategory(obj) {
    const schema = Joi.object({
        name: Joi.string().trim(),
        description: Joi.string().trim(),
        isFeaturedCat: Joi.boolean(),
        image: Joi.string(),
    });
    return { error } = schema.validate(obj);
}



module.exports = {
    Category,
    validateCreateCategory,
    validateUpdateCategory
}
