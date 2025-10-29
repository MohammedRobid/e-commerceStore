const express = require("express");
const router = express.Router();
const asyncHandler = require("express-async-handler"); // عبارة عن مكتبة تعمل بدل ال try{}catch{}
const bcrypt = require('bcrypt'); // وهي لتشفير كلمة المرور
const jwt = require('jsonwebtoken'); // وهي لعمل token
const {
    User,
    validateLoginUser,
    validateRegisterUser
} = require('../models/User');
const { cookieAuth } = require("../middlewares/middleware");




/**
 *  @desc Register New User
 *  @route /api/auth/register
 *  @method POST
 *  @access public
 */
router.post("/register", asyncHandler(
    async (req, res) => {
        const { error } = validateRegisterUser(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        let user = await User.findOne({ email: req.body.email });
        if (user) {
            return res.status(400).json({ message: "this user already registered" });
        }

        // وهو تشفير كلمة المرور
        const salt = await bcrypt.genSalt(10);
        req.body.password = await bcrypt.hash(req.body.password, salt);

        user = new User({
            name: req.body.name,
            email: req.body.email,
            password: req.body.password,
            phone: req.body.phone,
            role: "user",
        });
        const result = await user.save();

        // وهو عمل token
        let token = jwt.sign({ email: user.email, id: user._id, role: user.role },
            process.env.SECRET_KEY, { expiresIn: "1w" });

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        // وهو يرجع جميع البيانات حق المستخدم ماعدا كلمة المرور
        // const { password, ...other } = result._doc;
        // res.status(201).json({ message: "User registered successfully", ...other, token });
        res.status(201).json({ message: "User registered successfully", user: result, token, role: user.role });

    }
));


/**
 *  @desc Login User
 *  @route /api/auth/login
 *  @method POST
 *  @access public
 */
router.post("/login", asyncHandler(
    async (req, res) => {
        const { error } = validateLoginUser(req.body);
        if (error) {
            return res.status(400).json({ message: error.details[0].message });
        }

        let user = await User.findOne({ email: req.body.email });
        if (!user) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        // وهو يفتح التشفير حق كلمة المرور التي في قاعدة البيانات ويقارنها مع كلمة المرور التي ادخلها المستخدم
        const isPasswordMatch = await bcrypt.compare(req.body.password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({ message: "Invalid email or password" });
        }

        const role = (user.role || "user").trim();

        let token = jwt.sign({ email: user.email, id: user._id, role },
            process.env.SECRET_KEY, { expiresIn: "1w" });

        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "development",
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        const redirectPath = role === "admin" ? "/admin" : "/";
        console.log({ role, redirectPath });

        // وهو يرجع جميع البيانات حق المستخدم ماعدا كلمة المرور
        // const { password, ...other } = user._doc;
        // res.status(201).json({ message: "User Signin successfully", ...other, token, role, redirect: redirectPath });
        return res.status(200).json({ message: "User Signin successfully", user, token, role, redirect: redirectPath });

    }
));



module.exports = router;