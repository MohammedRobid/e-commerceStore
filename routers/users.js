const express = require("express");
const router = express.Router();
const asyncHandler = require("express-async-handler"); // عبارة عن مكتبة تعمل بدل ال try{}catch{}
const bcrypt = require('bcrypt'); // وهي لتشفير كلمة المرور

const {
    User,
    validateCreateUser,
    validateUpdateUser,
    validateChangeRole,
    validateChangeAction
} = require('../models/User');

const { verifyTokenAndAdmin, verifyTokenAndAuthorization } = require("../middlewares/verifyToken");
const { cookieAuth } = require("../middlewares/middleware");



// verfiy user  تتحقق مما إذا كان المستخدم مسجل دخوله بالفعل (مثلاً عبر الكوكيز أو الجلسة).
router.get("/verify", cookieAuth, async (req, res) => {
    try {
        console.log("req.user from cookieAuth:", req.user);
        const user = await User.findById(req.user.id).select("-password")
        if (!user) {
            return res.status(401).json({ message: "User not found" });
        }

        res.status(200).json({
            message: "Token valid",
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                phone: user.phone,
                role: user.role,
                action: user.action
            }
        });
    } catch (error) {
        res.status(401).json({ message: "Invalid token" });
    }
});


// get all users
// router.get("/getUsers", cookieAuth, asyncHandler(
router.get("/getUsers", asyncHandler(
    async (req, res) => {
        const users = await User.find().select("-password");
        res.status(200).json(users);
    }
));

// get user by id
router.get("/:id", asyncHandler(
    async (req, res) => {
        // يجلب جميع بيانات المستخدم ماعداء كلمة المرور password
        const user = await User.findById(req.params.id).select("-password");
        if (user) {
            res.status(200).json(user);
        } else {
            res.status(404).json({ message: "user not found" });
        }
    }
));


// Create User
router.post("/createUser", cookieAuth, asyncHandler(
    async (req, res) => {
        const { email, password, name, phone } = req.body
        if (!email || !password || !name || !phone) {
            return res.status(400).json({ message: "Email and Name and password and Phone are required" })
        }
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User Already Exists" })
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = new User({
            email,
            password: hashedPassword,
            name,
            phone,
            role: "user",
        });
        await newUser.save();
        res.status(201).json({ message: "Create User successfully", user: newUser });
    }
));


// Update user
// router.put("/updateUser/:id", cookieAuth, asyncHandler(
router.put("/updateUser/:id", asyncHandler(
    async (req, res) => {

        //وهو عمل تشفير لكلمة المرور الجديده
        if (req.body.password) {
            const salt = await bcrypt.genSalt(10);
            req.body.password = await bcrypt.hash(req.body.password, salt);
        }

        const updatedUser = await User.findByIdAndUpdate(req.params.id,
            req.body, { new: true }).select("-password"); //select("-password") يرجع جميع البيانات ماعد كلمة المرور
        // { new: true } وهو يعرض البيانات الجديده التي تم تعديلها
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" })
        }
        // res.status(200).json(updatedUser);
        res.json({ message: "User updated successfully", updatedUser });
    }
));


// change user Role by id
router.put("/changeRole/:id", cookieAuth, asyncHandler(
    async (req, res) => {
        const { error } = validateChangeRole(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }
        const user = await User.findByIdAndUpdate(req.params.id, {
            $set: { role: req.body.role }
        }, { new: true }).select("-password");
        res.status(200).json(user);
    }
));

// change user Action by id
router.put("/changeAction/:id", cookieAuth, asyncHandler(
    async (req, res) => {
        const { error } = validateChangeAction(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }
        const user = await User.findByIdAndUpdate(req.params.id, {
            $set: { action: req.body.action }
        }, { new: true }).select("-password");
        res.status(200).json(user);
    }
));


// delete user by id
// router.delete("/deleteUser/:id", cookieAuth, asyncHandler(
router.delete("/deleteUser/:id", asyncHandler(
    async (req, res) => {
        const user = await User.findById(req.params.id).select("-password");
        if (user) {
            await User.findByIdAndDelete(req.params.id);
            res.status(200).json({ message: "User  deleted successfully" });
        } else {
            res.status(404).json({ message: "user not found" });
        }
    }
));


//  Logout
router.post("/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
    });
    res.status(200).json({ message: "Logged out successfully" });
});




module.exports = router;