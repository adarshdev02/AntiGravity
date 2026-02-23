import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Applications() {
    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        loadApplications();
    }, []);

    const loadApplications = async () => {
        try {
            const res = await api.get('/jobs/applications');
            setApplications(res.data);
        } catch (err) {
            console.error('Load applications error:', err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusInfo = (app) => {
        const map = {
            pending: { badge: 'badge-warning', text: 'Pending', icon: '⏳' },
            shortlisted: { badge: 'badge-success', text: 'Shortlisted', icon: '✅' },
            aptitude_passed: { badge: 'badge-success', text: 'Aptitude Passed', icon: '🧠' },
            aptitude_failed: { badge: 'badge-danger', text: 'Aptitude Failed', icon: '❌' },
            coding_passed: { badge: 'badge-success', text: 'Coding Passed', icon: '💻' },
            coding_failed: { badge: 'badge-danger', text: 'Coding Failed', icon: '❌' },
            selected: { badge: 'badge-success', text: 'Selected!', icon: '🎉' },
            rejected: { badge: 'badge-danger', text: 'Not Shortlisted', icon: '❌' },
        };
        return map[app.overallResult] || { badge: 'badge-info', text: app.overallResult, icon: '📋' };
    };

    const getNextAction = (app) => {
        if (app.currentStage === 'aptitude' && app.isShortlisted) {
            return (
                <button className="btn btn-primary btn-sm" onClick={() => navigate(`/aptitude/${app._id}`)}>
                    📝 Take Aptitude Test
                </button>
            );
        }
        if (app.currentStage === 'coding' && app.aptitudePassed) {
            return (
                <button className="btn btn-primary btn-sm" onClick={() => navigate(`/coding/${app._id}`)}>
                    💻 Coding Challenge
                </button>
            );
        }
        if (app.currentStage === 'completed') {
            return (
                <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/results/${app._id}`)}>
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
                    <p className="text-muted">Loading applications...</p>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="page-container">
                <div className="page-header">
                    <h1>📋 My Applications</h1>
                    <p>Track the progress of your job applications</p>
                </div>

                {applications.length === 0 ? (
                    <div className="empty-state">
                        <span className="empty-icon">📭</span>
                        <h3>No applications yet</h3>
                        <p>Apply to jobs from the dashboard to get started</p>
                        <button className="btn btn-primary mt-4" onClick={() => navigate('/dashboard')}>
                            Browse Jobs
                        </button>
                    </div>
                ) : (
                    <div className="applications-list">
                        {applications.map((app) => {
                            const status = getStatusInfo(app);
                            return (
                                <div key={app._id} className="application-card">
                                    <div className="application-info">
                                        <h3>{app.jobId?.title || 'Job'}</h3>
                                        <p>
                                            {app.jobId?.company} • {app.jobId?.location} •{' '}
                                            Matched: {app.totalMatchCount} keywords
                                        </p>
                                    </div>
                                    <div className="application-actions">
                                        <span className={`badge ${status.badge}`}>
                                            {status.icon} {status.text}
                                        </span>
                                        {getNextAction(app)}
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
