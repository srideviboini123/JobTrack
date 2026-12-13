
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
    {
        companyName: {
            type: String,
            required: true,
            trim: true,
            validate: {
                validator: value => Boolean(value?.trim()),
                message: "Company name is required."
            }
        },

        jobRole: {
            type: String,
            required: true,
            trim: true,
            validate: {
                validator: value => Boolean(value?.trim()),
                message: "Job role is required."
            }
        },

        location: {
            type: String,
            trim: true
        },

        jobType: {
            type: String,
            enum: ["Full-time", "Part-time", "Internship", "Contract"],
            default: "Full-time"
        },

        experience: {
            type: String,
            default: "Fresher"
        },

        salary: {
            type: String
        },

        appliedDate: {
            type: Date,
            default: Date.now
        },

        status: {
            type: String,
            enum: ["Applied", "Interview", "Selected", "Rejected"],
            default: "Applied"
        },

        jobLink: {
            type: String,
            trim: true,
            validate: {
                validator: value => {
                    if (!value) {
                        return true;
                    }

                    try {
                        const url = new URL(value);
                        return url.protocol === "http:" || url.protocol === "https:";
                    } catch {
                        return false;
                    }
                },
                message: "Job link must be a valid HTTP or HTTPS URL."
            }
        },

        notes: {
            type: String,
            trim: true
        }
    },
    {
        timestamps: true
    }
);

const Job = mongoose.model("Job", jobSchema);

module.exports = Job;
