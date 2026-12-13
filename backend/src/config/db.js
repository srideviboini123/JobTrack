
const mongoose = require("mongoose");

const connectDB = async () => {
    const uri = process.env.MONGODB_URI;

    console.log("MongoDB URI exists:", Boolean(uri));
    console.log("URI starts correctly:", uri?.startsWith("mongodb+srv://"));
    console.log("URI contains placeholder:", uri?.includes("YOUR_PASSWORD"));
    console.log("URI has database name:", /mongodb\.net\/jobtrack\?/.test(uri || ""));
console.log("URI length:", uri.length);
console.log("Contains spaces:", /\s/.test(uri));
console.log("Contains angle brackets:", /[<>]/.test(uri));
console.log("Contains quotes:", /["']/.test(uri));
console.log("URI structure valid:", /^mongodb\+srv:\/\/[^:@/?]+:[^@/?]+@[^/?]+\.mongodb\.net\/jobtrack\?/.test(uri));
    try {
        const conn = await mongoose.connect(uri);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectDB;

