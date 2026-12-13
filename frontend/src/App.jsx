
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
            const response = await API.get("/jobs");
            setJobs(response.data.data);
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
        fetchJobs();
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
                <h1>JobTrack</h1>
                <p>Job Application Management System</p>
            </header>

            <main className="container">
                <div className="dashboard-heading">
                    <div>
                        <h2>Dashboard</h2>
                        <p className="subtitle">
                            Track and manage your job applications
                        </p>
                    </div>

                    <button
                        className="add-btn"
                        onClick={handleFormToggle}
                        disabled={isSubmitting || deletingJobId !== null}
                    >
                        {showForm ? "Close Form" : "+ Add Application"}
                    </button>
                </div>

                {submitMessage && (
                    <p
                        className={submitMessage.type === "error" ? "error" : "success"}
                        role={submitMessage.type === "error" ? "alert" : "status"}
                    >
                        {submitMessage.text}
                    </p>
                )}

                {showForm && (
                    <section className="form-section">
                        <h2>{editingJobId ? "Edit Job Application" : "Add Job Application"}</h2>

                        <form onSubmit={handleSubmit}>
                            <div className="form-grid">
                                <input
                                    type="text"
                                    name="companyName"
                                    placeholder="Company Name *"
                                    value={formData.companyName}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    type="text"
                                    name="jobRole"
                                    placeholder="Job Role *"
                                    value={formData.jobRole}
                                    onChange={handleChange}
                                    required
                                />

                                <input
                                    type="text"
                                    name="location"
                                    placeholder="Location"
                                    value={formData.location}
                                    onChange={handleChange}
                                />

                                <select
                                    name="jobType"
                                    value={formData.jobType}
                                    onChange={handleChange}
                                >
                                    <option>Full-time</option>
                                    <option>Part-time</option>
                                    <option>Internship</option>
                                    <option>Contract</option>
                                </select>

                                <input
                                    type="text"
                                    name="experience"
                                    placeholder="Experience"
                                    value={formData.experience}
                                    onChange={handleChange}
                                />

                                <input
                                    type="text"
                                    name="salary"
                                    placeholder="Salary (e.g. 3.5 LPA)"
                                    value={formData.salary}
                                    onChange={handleChange}
                                />

                                <input
                                    type="date"
                                    name="appliedDate"
                                    value={formData.appliedDate}
                                    onChange={handleChange}
                                />

                                <select
                                    name="status"
                                    value={formData.status}
                                    onChange={handleChange}
                                >
                                    <option>Applied</option>
                                    <option>Interview</option>
                                    <option>Selected</option>
                                    <option>Rejected</option>
                                </select>

                                <input
                                    type="url"
                                    name="jobLink"
                                    placeholder="Job Link"
                                    value={formData.jobLink}
                                    onChange={handleChange}
                                />

                                <textarea
                                    name="notes"
                                    placeholder="Additional Notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                />
                            </div>

                            <button
                                type="submit"
                                className="submit-btn"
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
                    <div className="stat-card">
                        <h3>Total Applications</h3>
                        <p>{totalJobs}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Applied</h3>
                        <p>{appliedJobs}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Interviews</h3>
                        <p>{interviewJobs}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Selected</h3>
                        <p>{selectedJobs}</p>
                    </div>

                    <div className="stat-card">
                        <h3>Rejected</h3>
                        <p>{rejectedJobs}</p>
                    </div>
                </div>

                <section className="applications-section">
                    <h2>Recent Applications</h2>

                    {loading && <p>Loading applications...</p>}
                    {error && <p className="error">{error}</p>}

                    {!loading && !error && jobs.length === 0 && (
                        <p>No job applications found. Add your first application!</p>
                    )}

                    <div className="form-grid">
                        <input
                            type="search"
                            aria-label="Search applications by company"
                            placeholder="Search by company name"
                            value={companySearch}
                            onChange={event => setCompanySearch(event.target.value)}
                        />
                        <select
                            aria-label="Filter applications by status"
                            value={statusFilter}
                            onChange={event => setStatusFilter(event.target.value)}
                        >
                            <option>All</option>
                            <option>Applied</option>
                            <option>Interview</option>
                            <option>Selected</option>
                            <option>Rejected</option>
                        </select>
                    </div>

                    {!loading && !error && jobs.length > 0 && filteredJobs.length === 0 && (
                        <p>No applications match your search and status filter.</p>
                    )}

                    <div className="job-list">
                        {filteredJobs.map(job => (
                            <div className="job-card" key={job._id}>
                                <h3>{job.companyName}</h3>
                                <p>{job.jobRole}</p>
                                <p>{job.location}</p>
                                <p>{job.jobType}</p>
                                <p>{job.salary}</p>

                                <span className="status">
                                    {job.status}
                                </span>
                                <div>
                                    <button
                                        type="button"
                                        className="add-btn"
                                        onClick={() => handleEdit(job)}
                                        disabled={isSubmitting || deletingJobId !== null}
                                    >
                                        Edit
                                    </button>
                                    <button
                                        type="button"
                                        className="submit-btn"
                                        onClick={() => handleDelete(job)}
                                        disabled={isSubmitting || deletingJobId !== null}
                                    >
                                        {deletingJobId === job._id ? "Deleting..." : "Delete"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </main>
        </div>
    );
}

export default App;


