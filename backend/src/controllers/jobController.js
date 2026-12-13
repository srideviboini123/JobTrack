
const Job = require("../models/Job");

const sendMutationError = (res, error) => {
    if (error.name === "ValidationError") {
        return res.status(400).json({
            success: false,
            message: "Please correct the invalid application details.",
            errors: Object.values(error.errors).map(fieldError => ({
                field: fieldError.path,
                message: fieldError.message
            }))
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: `Invalid value for ${error.path}.`
        });
    }

    console.error("Job application mutation failed:", error);
    return res.status(500).json({
        success: false,
        message: "Unable to save the job application due to a server error."
    });
};

// 1. Add a new job application
const createJob = async (req, res) => {
    try {
        const job = await Job.create(req.body);

        res.status(201).json({
            success: true,
            message: "Job application added successfully",
            data: job
        });
    } catch (error) {
        return sendMutationError(res, error);
    }
};

// 2. Get all job applications
const getAllJobs = async (req, res) => {
    try {
        const jobs = await Job.find().sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: jobs.length,
            data: jobs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// 3. Get a single job application
const getJobById = async (req, res) => {
    try {
        const job = await Job.findById(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        res.status(200).json({
            success: true,
            data: job
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

// 4. Update a job application
const updateJob = async (req, res) => {
    try {
        const job = await Job.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Job application updated successfully",
            data: job
        });
    } catch (error) {
        return sendMutationError(res, error);
    }
};

// 5. Delete a job application
const deleteJob = async (req, res) => {
    try {
        const job = await Job.findByIdAndDelete(req.params.id);

        if (!job) {
            return res.status(404).json({
                success: false,
                message: "Job application not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Job application deleted successfully"
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob
};
