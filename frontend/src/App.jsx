
import { useEffect, useRef, useState } from "react";
import API from "./services/api";
import "./App.css";

const createEmptyFormData = () => ({
    companyName: "",
    jobRole: "",
    location: "",
    jobType: "Full-time",
    experience: "Fresher",
    salary: "",
    appliedDate: new Date().toISOString().split("T")[0],
    status: "Applied",
    jobLink: "",
    notes: ""
});

const requestJobs = async () => {
    const response = await API.get("/jobs");
    return response.data.data;
};

function App() {
    const [jobs, setJobs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [companySearch, setCompanySearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [showForm, setShowForm] = useState(false);
    const [editingJobId, setEditingJobId] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deletingJobId, setDeletingJobId] = useState(null);
    const [submitMessage, setSubmitMessage] = useState(null);
    const mutationInProgress = useRef(false);
    const [formData, setFormData] = useState(createEmptyFormData);

    // Fetch job applications
    const fetchJobs = async () => {
        try {
            const jobs = await requestJobs();
            setJobs(jobs);
            setError("");
            return true;
        } catch (error) {
            setError("Unable to load job applications.");
            console.error(error);
            return false;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let isCurrent = true;

        const loadInitialJobs = async () => {
            try {
                const jobs = await requestJobs();
                if (!isCurrent) return;
                setJobs(jobs);
                setError("");
            } catch (error) {
                if (!isCurrent) return;
                setError("Unable to load job applications.");
                console.error(error);
            } finally {
                if (isCurrent) setLoading(false);
            }
        };

        void loadInitialJobs();
        return () => {
            isCurrent = false;
        };
    }, []);

    // Handle form input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData(previousData => ({
            ...previousData,
            [name]: value
        }));
    };

    const handleFormToggle = () => {
        if (showForm) {
            setShowForm(false);
            setEditingJobId(null);
            setFormData(createEmptyFormData());
            return;
        }

        setSubmitMessage(null);
        setFormData(createEmptyFormData());
        setEditingJobId(null);
        setShowForm(true);
    };

    const handleEdit = (job) => {
        setFormData({
            companyName: job.companyName || "",
            jobRole: job.jobRole || "",
            location: job.location || "",
            jobType: job.jobType || "Full-time",
            experience: job.experience || "Fresher",
            salary: job.salary || "",
            appliedDate: job.appliedDate
                ? new Date(job.appliedDate).toISOString().split("T")[0]
                : new Date().toISOString().split("T")[0],
            status: job.status || "Applied",
            jobLink: job.jobLink || "",
            notes: job.notes || ""
        });
        setEditingJobId(job._id);
        setSubmitMessage(null);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (mutationInProgress.current) {
            return;
        }

        const submissionData = {
            ...formData,
            companyName: formData.companyName.trim(),
            jobRole: formData.jobRole.trim(),
            jobLink: formData.jobLink.trim()
        };
        const missingRequiredFields = [];

        if (!submissionData.companyName) {
            missingRequiredFields.push("company name");
        }
        if (!submissionData.jobRole) {
            missingRequiredFields.push("job role");
        }
        if (missingRequiredFields.length > 0) {
            setSubmitMessage({
                type: "error",
                text: `Please enter a ${missingRequiredFields.join(" and ")}.`
            });
            return;
        }

        mutationInProgress.current = true;
        setIsSubmitting(true);
        setSubmitMessage(null);
        const isEditing = Boolean(editingJobId);

        try {
            if (isEditing) {
                await API.put(`/jobs/${editingJobId}`, submissionData);
            } else {
                await API.post("/jobs", submissionData);
            }

            const jobsRefreshed = await fetchJobs();

            setSubmitMessage({
                type: jobsRefreshed ? "success" : "error",
                text: jobsRefreshed
                    ? `Job application ${isEditing ? "updated" : "added"} successfully.`
                    : `Application ${isEditing ? "updated" : "added"}, but the dashboard could not be refreshed.`
            });

            setFormData(createEmptyFormData());
            setEditingJobId(null);
            setShowForm(false);
        } catch (error) {
            const fieldMessages = error.response?.data?.errors
                ?.map(fieldError => fieldError.message)
                .filter(Boolean);
            setSubmitMessage({
                type: "error",
                text: fieldMessages?.length
                    ? fieldMessages.join(" ")
                    : error.response?.data?.message ||
                    `Unable to ${isEditing ? "update" : "add"} job application.`
            });
        } finally {
            mutationInProgress.current = false;
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (job) => {
        if (mutationInProgress.current) {
            return;
        }

        const confirmed = window.confirm(
            `Delete the application for ${job.companyName} - ${job.jobRole}?`
        );
        if (!confirmed) {
            return;
        }

        mutationInProgress.current = true;
        setDeletingJobId(job._id);
        setSubmitMessage(null);

        try {
            await API.delete(`/jobs/${job._id}`);
            const jobsRefreshed = await fetchJobs();

            setSubmitMessage({
                type: jobsRefreshed ? "success" : "error",
                text: jobsRefreshed
                    ? "Job application deleted successfully."
                    : "Application deleted, but the dashboard could not be refreshed."
            });
        } catch (error) {
            setSubmitMessage({
                type: "error",
                text: error.response?.data?.message ||
                    "Unable to delete job application."
            });
        } finally {
            mutationInProgress.current = false;
            setDeletingJobId(null);
        }
    };

    // Dashboard statistics
    const totalJobs = jobs.length;

    const appliedJobs = jobs.filter(
        job => job.status === "Applied"
    ).length;

    const interviewJobs = jobs.filter(
        job => job.status === "Interview"
    ).length;

    const selectedJobs = jobs.filter(
        job => job.status === "Selected"
    ).length;

    const rejectedJobs = jobs.filter(
        job => job.status === "Rejected"
    ).length;

    const filteredJobs = jobs.filter(job => {
        const matchesCompany = job.companyName
            .toLowerCase()
            .includes(companySearch.trim().toLowerCase());
        const matchesStatus = statusFilter === "All" || job.status === statusFilter;

        return matchesCompany && matchesStatus;
    });

    return (
        <div className="app">
            <header className="header">
                <div className="header-inner">
                    <div className="brand">
                        <span className="brand-mark" aria-hidden="true">J</span>
                        <div>
                            <h1>JobTrack</h1>
                            <p>Job Application Management System</p>
                        </div>
                    </div>
                    <span className="header-note">Your career, organized</span>
                </div>
            </header>

            <main className="container">
                <div className="dashboard-heading">
                    <div>
                        <h2>Dashboard</h2>
                        <p className="subtitle">
                            Keep every opportunity moving forward.
                        </p>
                    </div>

                    <button
                        className="btn btn-primary"
                        onClick={handleFormToggle}
                        disabled={isSubmitting || deletingJobId !== null}
                    >
                        {showForm ? "Close Form" : "+ Add Application"}
                    </button>
                </div>

                {submitMessage && (
                    <p
                        className={`notice notice--${submitMessage.type}`}
                        role={submitMessage.type === "error" ? "alert" : "status"}
                    >
                        {submitMessage.text}
                    </p>
                )}

                {showForm && (
                    <section className="form-section" aria-labelledby="job-form-title">
                        <p className="section-eyebrow">
                            {editingJobId ? "Update your records" : "New opportunity"}
                        </p>
                        <h2 id="job-form-title">
                            {editingJobId ? "Edit Job Application" : "Add Job Application"}
                        </h2>

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <label className="field" htmlFor="company-name">
                                    <span>Company name *</span>
                                    <input
                                        id="company-name"
                                        type="text"
                                        name="companyName"
                                        value={formData.companyName}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label className="field" htmlFor="job-role">
                                    <span>Job role *</span>
                                    <input
                                        id="job-role"
                                        type="text"
                                        name="jobRole"
                                        value={formData.jobRole}
                                        onChange={handleChange}
                                        required
                                    />
                                </label>

                                <label className="field" htmlFor="location">
                                    <span>Location</span>
                                    <input
                                        id="location"
                                        type="text"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label className="field" htmlFor="job-type">
                                    <span>Job type</span>
                                    <select
                                        id="job-type"
                                        name="jobType"
                                        value={formData.jobType}
                                        onChange={handleChange}
                                    >
                                        <option>Full-time</option>
                                        <option>Part-time</option>
                                        <option>Internship</option>
                                        <option>Contract</option>
                                    </select>
                                </label>

                                <label className="field" htmlFor="experience">
                                    <span>Experience</span>
                                    <input
                                        id="experience"
                                        type="text"
                                        name="experience"
                                        value={formData.experience}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label className="field" htmlFor="salary">
                                    <span>Salary</span>
                                    <input
                                        id="salary"
                                        type="text"
                                        name="salary"
                                        placeholder="e.g. 3.5 LPA"
                                        value={formData.salary}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label className="field" htmlFor="applied-date">
                                    <span>Applied date</span>
                                    <input
                                        id="applied-date"
                                        type="date"
                                        name="appliedDate"
                                        value={formData.appliedDate}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label className="field" htmlFor="application-status">
                                    <span>Status</span>
                                    <select
                                        id="application-status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleChange}
                                    >
                                        <option>Applied</option>
                                        <option>Interview</option>
                                        <option>Selected</option>
                                        <option>Rejected</option>
                                    </select>
                                </label>

                                <label className="field" htmlFor="job-link">
                                    <span>Job link</span>
                                    <input
                                        id="job-link"
                                        type="url"
                                        name="jobLink"
                                        value={formData.jobLink}
                                        onChange={handleChange}
                                    />
                                </label>

                                <label className="field field--full" htmlFor="notes">
                                    <span>Notes</span>
                                    <textarea
                                        id="notes"
                                        name="notes"
                                        value={formData.notes}
                                        onChange={handleChange}
                                    />
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={isSubmitting || deletingJobId !== null}
                            >
                                {isSubmitting
                                    ? "Saving..."
                                    : `${editingJobId ? "Update" : "Save"} Application`}
                            </button>
                        </form>
                    </section>
                )}

                <div className="stats-grid">
                    <article className="stat-card stat-card--total">
                        <h3>Total Applications</h3>
                        <p>{totalJobs}</p>
                    </article>

                    <article className="stat-card stat-card--applied">
                        <h3>Applied</h3>
                        <p>{appliedJobs}</p>
                    </article>

                    <article className="stat-card stat-card--interview">
                        <h3>Interviews</h3>
                        <p>{interviewJobs}</p>
                    </article>

                    <article className="stat-card stat-card--selected">
                        <h3>Selected</h3>
                        <p>{selectedJobs}</p>
                    </article>

                    <article className="stat-card stat-card--rejected">
                        <h3>Rejected</h3>
                        <p>{rejectedJobs}</p>
                    </article>
                </div>

                <section className="applications-section" aria-labelledby="applications-title">
                    <div className="section-heading">
                        <div>
                            <p className="section-eyebrow">Your opportunities</p>
                            <h2 id="applications-title">Recent Applications</h2>
                        </div>
                    </div>

                    {loading && <p className="loading-state" role="status">Loading applications...</p>}
                    {error && <p className="notice notice--error" role="alert">{error}</p>}

                    {!loading && !error && jobs.length === 0 && (
                        <p className="empty-state">No job applications found. Add your first application!</p>
                    )}

                    <div className="filter-bar">
                        <label className="field" htmlFor="company-search">
                            <span>Search by company</span>
                            <input
                                id="company-search"
                                type="search"
                                placeholder="Enter a company name"
                                value={companySearch}
                                onChange={event => setCompanySearch(event.target.value)}
                            />
                        </label>
                        <label className="field" htmlFor="status-filter">
                            <span>Filter by status</span>
                            <select
                                id="status-filter"
                                value={statusFilter}
                                onChange={event => setStatusFilter(event.target.value)}
                            >
                                <option>All</option>
                                <option>Applied</option>
                                <option>Interview</option>
                                <option>Selected</option>
                                <option>Rejected</option>
                            </select>
                        </label>
                    </div>

                    {!loading && !error && jobs.length > 0 && filteredJobs.length === 0 && (
                        <p className="empty-state">No applications match your search and status filter.</p>
                    )}

                    <div className="job-list">
                        {filteredJobs.map(job => (
                            <article className="job-card" key={job._id}>
                                <div className="job-card-heading">
                                    <div>
                                        <h3>{job.companyName}</h3>
                                        <p className="job-role">{job.jobRole}</p>
                                    </div>
                                    <span className={`status status--${job.status.toLowerCase()}`}>
                                        {job.status}
                                    </span>
                                </div>

                                <div className="job-details">
                                    <p className="job-detail">
                                        <span>Location</span>
                                        {job.location || "Not specified"}
                                    </p>
                                    <p className="job-detail">
                                        <span>Job type</span>
                                        {job.jobType}
                                    </p>
                                    <p className="job-detail">
                                        <span>Salary</span>
                                        {job.salary || "Not specified"}
                                    </p>
                                </div>

                                <div className="job-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => handleEdit(job)}
                                        disabled={isSubmitting || deletingJobId !== null}
                                        aria-label={`Edit ${job.companyName} application`}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        onClick={() => handleDelete(job)}
                                        disabled={isSubmitting || deletingJobId !== null}
                                        aria-label={`Delete ${job.companyName} application`}
                                    >
                                        {deletingJobId === job._id ? "Deleting..." : "Delete"}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default App;


