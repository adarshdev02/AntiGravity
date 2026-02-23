import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Results() {
    const { applicationId } = useParams();
    const navigate = useNavigate();

    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadResults();
    }, []);

    const loadResults = async () => {
        try {
            const res = await api.get(`/test/results/${applicationId}`);
            setResults(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load results');
        } finally {
            setLoading(false);
        }
    };

    const getVerdictClass = (result) => {
        if (result === 'selected') return 'selected';
        if (['rejected', 'aptitude_failed', 'coding_failed'].includes(result)) return 'rejected';
        return 'pending';
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="loading-page">
                    <div className="spinner"></div>
                    <p className="text-muted">Loading results...</p>
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Navbar />
                <div className="page-container">
                    <div className="alert alert-error">⚠️ {error}</div>
                    <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
                        ← Back to Dashboard
                    </button>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="page-container" style={{ maxWidth: 700 }}>
                <div className="results-card" style={{ animation: 'slideUp 0.5s ease-out' }}>
                    <div className="results-header">
                        <h2>{results.jobTitle}</h2>
                        <p>{results.company}</p>
                    </div>

                    <div className="results-stages">
                        {/* Stage 1: Shortlisting */}
                        <div className="result-stage">
                            <div className={`stage-icon ${results.shortlisting.isShortlisted ? 'passed' : 'failed'}`}>
                                {results.shortlisting.isShortlisted ? '✅' : '❌'}
                            </div>
                            <div className="stage-details">
                                <h3>Stage 1 — Resume Shortlisting</h3>
                                <p>
                                    {results.shortlisting.totalMatches} keywords matched
                                    {results.shortlisting.matchedKeywords?.length > 0 && (
                                        <> — {results.shortlisting.matchedKeywords.join(', ')}</>
                                    )}
                                </p>
                                <p style={{ fontWeight: 500, marginTop: 4 }}>{results.shortlisting.status}</p>
                            </div>
                        </div>

                        {/* Stage 2: Aptitude */}
                        <div className="result-stage">
                            <div
                                className={`stage-icon ${results.aptitude.passed === null
                                        ? 'pending'
                                        : results.aptitude.passed
                                            ? 'passed'
                                            : 'failed'
                                    }`}
                            >
                                {results.aptitude.passed === null ? '⏳' : results.aptitude.passed ? '🧠' : '❌'}
                            </div>
                            <div className="stage-details">
                                <h3>Stage 2 — Aptitude Test</h3>
                                <p>
                                    {results.aptitude.score !== null
                                        ? `Score: ${results.aptitude.score}/${results.aptitude.totalQuestions} (need ≥ 7)`
                                        : 'Not attempted yet'}
                                </p>
                                <p style={{ fontWeight: 500, marginTop: 4 }}>{results.aptitude.status}</p>
                            </div>
                        </div>

                        {/* Stage 3: Coding */}
                        <div className="result-stage">
                            <div
                                className={`stage-icon ${results.coding.passed === null
                                        ? 'pending'
                                        : results.coding.passed
                                            ? 'passed'
                                            : 'failed'
                                    }`}
                            >
                                {results.coding.passed === null ? '⏳' : results.coding.passed ? '💻' : '❌'}
                            </div>
                            <div className="stage-details">
                                <h3>Stage 3 — Coding Challenge</h3>
                                <p>
                                    {results.coding.score !== null
                                        ? `Test cases passed: ${results.coding.score}%`
                                        : 'Not attempted yet'}
                                </p>
                                <p style={{ fontWeight: 500, marginTop: 4 }}>{results.coding.status}</p>
                            </div>
                        </div>

                        {/* Overall Verdict */}
                        <div className={`verdict-box ${getVerdictClass(results.overallResult)}`}>
                            <div style={{ fontSize: '1.3rem', marginBottom: 4 }}>
                                {results.overallVerdict}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-center gap-4 mt-6">
                    <button className="btn btn-secondary" onClick={() => navigate('/applications')}>
                        ← My Applications
                    </button>
                    <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>
                        Browse More Jobs
                    </button>
                </div>
            </div>
        </>
    );
}
