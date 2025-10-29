const mongoose = require("mongoose");

const connectDB = async () => {
    await mongoose.connect(process.env.MONGO_URL)
        .then(() => console.log("MongoDB connected successfully"))
        .catch((error) => console.log("Connection Failed To MongoDB!", error));
}

module.exports = connectDB;
