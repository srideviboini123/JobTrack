
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const connectDB = require("./config/db");
const jobRoutes = require("./routes/jobRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// API routes
app.use("/api/jobs", jobRoutes);

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to JobTrack Backend API!");
});

// Server port
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`JobTrack server running on port ${PORT}`);
    });
};

startServer();


