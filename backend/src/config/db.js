
const mongoose = require("mongoose");

const connectDB = async () => {
    const uri = process.env.MONGODB_URI;

    if (!uri) {
        throw new Error("MONGODB_URI is required.");
    }

    try {
        await mongoose.connect(uri);
        console.log("MongoDB connected.");
    } catch {
        throw new Error("MongoDB connection failed.");
    }
};

module.exports = connectDB;

