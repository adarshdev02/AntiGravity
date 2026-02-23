import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function CodingChallenge() {
    const { applicationId } = useParams();
    const navigate = useNavigate();

    const [question, setQuestion] = useState(null);
    const [code, setCode] = useState('');
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        loadQuestion();
    }, []);

    const loadQuestion = async () => {
        try {
            const res = await api.get('/test/coding');
            setQuestion(res.data);
            setCode(res.data.starterCode || '');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load question');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (!code.trim()) {
            setError('Please write some code before submitting');
            return;
        }

        setSubmitting(true);
        setError('');

        try {
            const res = await api.post(`/test/coding/${applicationId}`, { code });
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    const handleKeyDown = (e) => {
        // Handle Tab key for indentation
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = e.target.selectionStart;
            const end = e.target.selectionEnd;
            const newCode = code.substring(0, start) + '  ' + code.substring(end);
            setCode(newCode);
            setTimeout(() => {
                e.target.selectionStart = e.target.selectionEnd = start + 2;
            }, 0);
        }
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="loading-page">
                    <div className="spinner"></div>
                    <p className="text-muted">Loading coding challenge...</p>
                </div>
            </>
        );
    }

    if (error && !question) {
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
            <div className="page-container">
                <div className="page-header">
                    <h1>💻 Coding Challenge</h1>
                    <p>Solve the problem below. Your code will be tested against multiple test cases.</p>
                </div>

                {error && <div className="alert alert-error">⚠️ {error}</div>}

                {/* Result Summary */}
                {result && (
                    <div className="card mb-6 text-center" style={{ padding: 40 }}>
                        <div className={`score-circle ${result.codingPassed ? 'pass' : 'fail'}`}>
                            {result.passedTests}/{result.totalTests}
                        </div>
                        <h2 style={{ fontSize: '1.3rem', marginBottom: 8 }}>
                            {result.codingPassed ? '🎉 Challenge Passed!' : '❌ Challenge Failed'}
                        </h2>
                        <p className="text-muted mb-4">
                            {result.passedTests} out of {result.totalTests} test cases passed ({result.codingScore}%)
                        </p>

                        {/* Test case results */}
                        <div style={{ textAlign: 'left', marginTop: 20 }}>
                            <h3 style={{ fontSize: '1rem', marginBottom: 12 }}>Test Case Results</h3>
                            {result.testResults?.map((tc, i) => (
                                <div
                                    key={i}
                                    className="flex items-center gap-4"
                                    style={{
                                        padding: '10px 14px',
                                        background: tc.passed ? 'var(--success-bg)' : 'var(--danger-bg)',
                                        borderRadius: 'var(--radius-sm)',
                                        marginBottom: 6,
                                        fontSize: '0.85rem',
                                    }}
                                >
                                    <span>{tc.passed ? '✅' : '❌'}</span>
                                    <span style={{ color: 'var(--text-secondary)' }}>
                                        Input: nums={JSON.stringify(tc.input.nums)}, target={tc.input.target}
                                    </span>
                                    <span style={{ marginLeft: 'auto', fontFamily: 'monospace' }}>
                                        Expected: {JSON.stringify(tc.expected)} | Got: {JSON.stringify(tc.got)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="flex justify-center gap-4 mt-6">
                            <button
                                className="btn btn-primary"
                                onClick={() => navigate(`/results/${applicationId}`)}
                            >
                                📊 View Overall Results →
                            </button>
                        </div>
                    </div>
                )}

                {/* Question + Code Editor Split */}
                <div className="code-question-panel">
                    {/* Left — Question Description */}
                    <div className="code-question-desc">
                        <div className="flex items-center gap-2 mb-4">
                            <h2>{question?.title}</h2>
                            <span className="badge badge-warning">{question?.difficulty}</span>
                        </div>

                        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-line' }}>
                            {question?.description}
                        </p>

                        <h3 style={{ fontSize: '0.95rem', marginTop: 20, marginBottom: 12 }}>Examples</h3>
                        {question?.examples?.map((ex, i) => (
                            <div key={i} className="example-block">
                                <p><strong>Input:</strong> {ex.input}</p>
                                <p><strong>Output:</strong> {ex.output}</p>
                                {ex.explanation && (
                                    <p><strong>Explanation:</strong> {ex.explanation}</p>
                                )}
                            </div>
                        ))}

                        <h3 style={{ fontSize: '0.95rem', marginTop: 20, marginBottom: 12 }}>Constraints</h3>
                        <ul className="constraints-list">
                            {question?.constraints?.map((c, i) => (
                                <li key={i}>{c}</li>
                            ))}
                        </ul>
                    </div>

                    {/* Right — Code Editor */}
                    <div className="flex flex-col gap-4">
                        <div style={{ flex: 1 }}>
                            <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8, display: 'block' }}>
                                JavaScript Solution
                            </label>
                            <textarea
                                className="code-editor"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Write your solution here..."
                                spellCheck={false}
                                disabled={!!result}
                                id="code-editor"
                            />
                        </div>

                        {!result && (
                            <button
                                className="btn btn-primary btn-lg btn-full"
                                onClick={handleSubmit}
                                disabled={submitting || !code.trim()}
                                id="submit-code-btn"
                            >
                                {submitting ? (
                                    <>
                                        <span className="spinner"></span> Running Test Cases...
                                    </>
                                ) : (
                                    '🚀 Submit Solution'
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
