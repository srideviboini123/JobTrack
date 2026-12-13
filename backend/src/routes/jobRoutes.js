
const express = require("express");

const router = express.Router();

const {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob
} = require("../controllers/jobController");

// POST - Create a new job
router.post("/", createJob);

// GET - Get all jobs
router.get("/", getAllJobs);

// GET - Get a single job by ID
router.get("/:id", getJobById);

// PUT - Update a job
router.put("/:id", updateJob);

// DELETE - Delete a job
router.delete("/:id", deleteJob);

module.exports = router;
