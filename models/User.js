const mongoose = require('mongoose');
const Joi = require('joi');  // وهي لعنل validate التحقق من مدخلات المستخدم

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: true,
        minlength: 2,
        maxlength: 200,
    },
    email: {
        type: String,
        trim: true,
        required: true,
        unique: true,
        minlength: 5,
        maxlength: 100,
    },
    password: {
        type: String,
        trim: true,
        required: true,
        minlength: 3,
    },
    phone: {
        type: String,
        trim: true,
    },
    role: {
        type: String,
        enum: ["user", "admin", "customer", "seller"],
        default: "user",
    },
    action: {
        type: Boolean,
        default: true,
    }
}, { timestamps: true });


const User = mongoose.model('User', UserSchema);

// Validate Register User
function validateRegisterUser(obj) {
    const schema = Joi.object({
        name: Joi.string().trim().min(2).max(200).required(),
        email: Joi.string().trim().min(5).max(100).required().email(),
        password: Joi.string().trim().min(3).required(),
        phone: Joi.string(),
    });
    return { error } = schema.validate(obj);
}

// Validate Login User
function validateLoginUser(obj) {
    const schema = Joi.object({
        email: Joi.string().trim().min(5).max(100).required().email(),
        password: Joi.string().trim().min(3).required(),
    });
    return { error } = schema.validate(obj);
}


// Validate Create User
function validateCreateUser(obj) {
    const schema = Joi.object({
        name: Joi.string().trim().min(2).max(200).required(),
        email: Joi.string().trim().min(5).max(100).required().email(),
        password: Joi.string().trim().min(3).required(),
        phone: Joi.string(),
    });
    return { error } = schema.validate(obj);
}

// Validate Update User
function validateUpdateUser(obj) {
    const schema = Joi.object({
        name: Joi.string().trim().min(2).max(200),
        email: Joi.string().trim().min(5).max(100).email(),
        password: Joi.string().trim().min(3),
        phone: Joi.string(),
    });
    return { error } = schema.validate(obj);
}


// Validate Change Role
function validateChangeRole(obj) {
    const schema = Joi.object({
        role: Joi.string().valid("user", "admin", "customer", "seller")
    });
    return { error } = schema.validate(obj);
}

// Validate Change Action
function validateChangeAction(obj) {
    const schema = Joi.object({
        action: Joi.boolean().required()
    });
    return { error } = schema.validate(obj);
}


module.exports = {
    User,
    validateRegisterUser,
    validateLoginUser,
    validateCreateUser,
    validateUpdateUser,
    validateChangeRole,
    validateChangeAction
}