const express = require("express");
const router = express.Router();
const asyncHandler = require("express-async-handler"); // عبارة عن مكتبة تعمل بدل ال try{}catch{}
const { verifyTokenAndAuthorization } = require('../middlewares/verifyToken');
const { cookieAuth } = require('../middlewares/middleware');

const { Favorite } = require('../models/Favorite');



router.get('/', cookieAuth, asyncHandler(
    async (req, res) => {
        const favorite = await Favorite.find().populate("user", "name email")
            .populate("product", "name price image");
        return res.json(favorite);
    }
));


router.post('/add', cookieAuth, asyncHandler(
    async (req, res) => {
        const { user, product } = req.body;
        
        const favorite = new Favorite({
            user,
            product
        });
        await favorite.save();
        res.status(201).json({ message: "Favorite created successfully" });
    }
));

router.put('/update/:id', cookieAuth, asyncHandler(
    async (req, res) => {
        const favorite = await Favorite.findByIdAndUpdate(req.params.id,
            req.body, { new: true }
        ).populate("user", "name email").populate("product", "name price image");
        if (!favorite) {
            return res.status(404).json({ message: "Favorite not found" });
        }
        res.json({ message: "Favorite updated successfully", favorite });
    }
));


router.delete('/delete/:id', cookieAuth, asyncHandler(
    async (req, res) => {
        const favorite = await Favorite.findByIdAndDelete(req.params.id);
        if (!favorite) {
            return res.status(404).json({ message: "Favorite not found" });
        }
        res.json({ message: "Favorite deleted successfully" });
    }
));


module.exports = router;