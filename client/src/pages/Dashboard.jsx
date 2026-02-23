import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Dashboard() {
    const [jobs, setJobs] = useState([]);
    const [applications, setApplications] = useState({});
    const [loading, setLoading] = useState(true);
    const [applyLoading, setApplyLoading] = useState(null);
    const [message, setMessage] = useState({ type: '', text: '' });
    const navigate = useNavigate();

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [jobsRes, appsRes] = await Promise.all([
                api.get('/jobs'),
                api.get('/jobs/applications'),
            ]);
            setJobs(jobsRes.data);
            // Create lookup map by jobId
            const appMap = {};
            appsRes.data.forEach((app) => {
                appMap[app.jobId._id || app.jobId] = app;
            });
            setApplications(appMap);
        } catch (err) {
            console.error('Load data error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleApply = async (jobId) => {
        setApplyLoading(jobId);
        setMessage({ type: '', text: '' });

        try {
            const res = await api.post(`/jobs/apply/${jobId}`);
            setMessage({
                type: res.data.isShortlisted ? 'success' : 'error',
                text: res.data.message,
            });
            // Reload applications
            const appsRes = await api.get('/jobs/applications');
            const appMap = {};
            appsRes.data.forEach((app) => {
                appMap[app.jobId._id || app.jobId] = app;
            });
            setApplications(appMap);
        } catch (err) {
            setMessage({
                type: 'error',
                text: err.response?.data?.message || 'Failed to apply',
            });
        } finally {
            setApplyLoading(null);
        }
    };

    const getApplicationStatus = (jobId) => {
        const app = applications[jobId];
        if (!app) return null;
        return app;
    };

    const renderStatusBadge = (app) => {
        if (!app) return null;

        const statusMap = {
            pending: { class: 'badge-warning', text: 'Pending' },
            shortlisted: { class: 'badge-success', text: 'Shortlisted' },
            aptitude_passed: { class: 'badge-success', text: 'Aptitude Passed' },
            aptitude_failed: { class: 'badge-danger', text: 'Aptitude Failed' },
            coding_passed: { class: 'badge-success', text: 'Coding Passed' },
            coding_failed: { class: 'badge-danger', text: 'Coding Failed' },
            selected: { class: 'badge-success', text: '🎉 Selected' },
            rejected: { class: 'badge-danger', text: 'Not Shortlisted' },
        };

        const status = statusMap[app.overallResult] || { class: 'badge-info', text: app.overallResult };
        return <span className={`badge ${status.class}`}>{status.text}</span>;
    };

    const renderActionButton = (job) => {
        const app = getApplicationStatus(job._id);

        if (!app) {
            return (
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => handleApply(job._id)}
                    disabled={applyLoading === job._id}
                    id={`apply-btn-${job._id}`}
                >
                    {applyLoading === job._id ? (
                        <>
                            <span className="spinner"></span> Applying...
                        </>
                    ) : (
                        '🚀 Apply Now'
                    )}
                </button>
            );
        }

        if (app.isShortlisted && app.currentStage === 'aptitude') {
            return (
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate(`/aptitude/${app._id}`)}
                >
                    📝 Take Aptitude Test
                </button>
            );
        }

        if (app.aptitudePassed && app.currentStage === 'coding') {
            return (
                <button
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate(`/coding/${app._id}`)}
                >
                    💻 Coding Challenge
                </button>
            );
        }

        if (app.currentStage === 'completed') {
            return (
                <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => navigate(`/results/${app._id}`)}
                >
                    📊 View Results
                </button>
            );
        }

        return null;
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="loading-page">
                    <div className="spinner"></div>
                    <p className="text-muted">Loading jobs...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="page-container">
                <div className="page-header">
                    <h1>💼 Available Jobs</h1>
                    <p>Browse and apply to jobs that match your skills</p>
                </div>

                {message.text && (
                    <div className={`alert alert-${message.type}`}>
                        {message.type === 'success' ? '✅' : '⚠️'} {message.text}
                    </div>
                )}

                {jobs.length === 0 ? (
                    <div className="empty-state">
                        <span className="empty-icon">📭</span>
                        <h3>No jobs available right now</h3>
                        <p>Check back later for new opportunities</p>
                    </div>
                ) : (
                    <div className="jobs-grid">
                        {jobs.map((job) => {
                            const app = getApplicationStatus(job._id);
                            return (
                                <div key={job._id} className="job-card">
                                    <div className="job-card-header">
                                        <div>
                                            <div className="job-card-title">{job.title}</div>
                                            <div className="job-card-company">{job.company}</div>
                                        </div>
                                        {renderStatusBadge(app)}
                                    </div>

                                    <div className="job-card-meta">
                                        <span>📍 {job.location}</span>
                                        <span>💰 {job.salary}</span>
                                        <span className="badge badge-accent">{job.type}</span>
                                    </div>

                                    <p className="job-card-desc">{job.description}</p>

                                    <div className="job-card-keywords">
                                        {job.keywords.map((kw) => (
                                            <span
                                                key={kw}
                                                className={`keyword-tag ${app?.matchedKeywords?.includes(kw) ? 'matched' : ''}`}
                                            >
                                                {kw}
                                            </span>
                                        ))}
                                    </div>

                                    {app && (
                                        <div className="text-sm text-muted mb-4">
                                            Matched: <strong>{app.totalMatchCount}</strong> keywords
                                            {app.matchedKeywords?.length > 0 && (
                                                <> — {app.matchedKeywords.join(', ')}</>
                                            )}
                                        </div>
                                    )}

                                    <div className="flex justify-between items-center">
                                        {renderActionButton(job)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </>
    );
}
