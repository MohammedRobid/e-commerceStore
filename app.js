const express = require('express');
const app = express();
const path = require('path'); // المكتبة التي من خلالها نحدد مسار الصور

const { notFound, errorHanlder } = require('./middlewares/errors');

const cors = require('cors');
const dotenv = require('dotenv').config();
const cookieParser = require("cookie-parser")


const connectDB = require('./config/db');

app.use(cookieParser());

connectDB();

app.use(cors({
  origin: "http://localhost:3000", // Your React app's URL
  credentials: true, // Allow credentials
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// وهو لمعرفة البيانات التي هي جائية من العميل client
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ limit: "10mb", extended: true }));

// routers
app.use("/api/auth", require('./routers/auth'));
app.use("/api/users", require('./routers/users'));
app.use("/api/category", require('./routers/categories'));
app.use("/api/products", require('./routers/products'));
app.use("/api/carts", require('./routers/carts'));
app.use("/api/favorites", require('./routers/favorites'));

// Static Folder  // وهو عرض الصور في المتصفح 
app.use("/images", express.static(path.join(__dirname, "images"))); // لازم نكتب هذا علشان نعرض الصور في المتصفح


// Error Hanlder Middleware
// عبارة عن دوال التي تتحقق من عنون url اذا كان خطاء يرجع رسالة على شكل json
app.use(notFound);
app.use(errorHanlder);


const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});