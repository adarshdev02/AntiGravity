import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function AptitudeTest() {
    const { applicationId } = useParams();
    const navigate = useNavigate();

    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({});
    const [timeLeft, setTimeLeft] = useState(600); // 10 minutes
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const timerRef = useRef(null);

    useEffect(() => {
        loadQuestions();
        return () => clearInterval(timerRef.current);
    }, []);

    useEffect(() => {
        if (questions.length > 0 && !result) {
            timerRef.current = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        clearInterval(timerRef.current);
                        handleSubmit(true);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => clearInterval(timerRef.current);
    }, [questions, result]);

    const loadQuestions = async () => {
        try {
            const res = await api.get('/test/aptitude');
            setQuestions(res.data.questions);
            setTimeLeft(res.data.timeLimit || 600);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load questions');
        } finally {
            setLoading(false);
        }
    };

    const selectAnswer = (questionId, optionIndex) => {
        if (result) return;
        setAnswers({ ...answers, [questionId]: optionIndex });
    };

    const handleSubmit = async (autoSubmit = false) => {
        if (result) return;

        clearInterval(timerRef.current);

        const answersArray = questions.map((q) => answers[q.id] ?? -1);
        const answered = answersArray.filter((a) => a !== -1).length;

        if (!autoSubmit && answered < 10) {
            if (!confirm(`You've answered ${answered}/10 questions. Unanswered ones will be marked wrong. Submit?`)) {
                return;
            }
        }

        setSubmitting(true);
        try {
            const res = await api.post(`/test/aptitude/${applicationId}`, {
                answers: answersArray,
            });
            setResult(res.data);
        } catch (err) {
            setError(err.response?.data?.message || 'Submission failed');
        } finally {
            setSubmitting(false);
        }
    };

    const formatTime = (seconds) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="loading-page">
                    <div className="spinner"></div>
                    <p className="text-muted">Loading aptitude test...</p>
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
            <div className="page-container">
                {/* Test Header with Timer */}
                <div className="test-header">
                    <div className="test-header-info">
                        <h2>📝 Aptitude Test</h2>
                        <p>
                            {result
                                ? `Completed — Score: ${result.score}/10`
                                : `Answer all 10 questions • Need 7/10 to pass`}
                        </p>
                    </div>
                    {!result && (
                        <div className={`timer ${timeLeft < 60 ? 'warning' : ''}`}>
                            ⏱ {formatTime(timeLeft)}
                        </div>
                    )}
                </div>

                {/* Result Summary */}
                {result && (
                    <div className="card mb-6 text-center" style={{ padding: 40 }}>
                        <div className={`score-circle ${result.passed ? 'pass' : 'fail'}`}>
                            {result.score}/10
                        </div>
                        <h2 style={{ fontSize: '1.3rem', marginBottom: 8 }}>
                            {result.passed ? '🎉 You Passed!' : '❌ Test Failed'}
                        </h2>
                        <p className="text-muted mb-4">
                            {result.passed
                                ? 'You qualified for the coding challenge!'
                                : 'You needed at least 7/10 to pass.'}
                        </p>
                        <div className="flex justify-center gap-4">
                            {result.passed ? (
                                <button
                                    className="btn btn-primary"
                                    onClick={() => navigate(`/coding/${applicationId}`)}
                                >
                                    💻 Start Coding Challenge →
                                </button>
                            ) : (
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate(`/results/${applicationId}`)}
                                >
                                    📊 View Full Results
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* Questions */}
                {questions.map((q, idx) => {
                    const questionResult = result?.results?.[idx];
                    return (
                        <div key={q.id} className="question-card">
                            <div className="question-number">Question {idx + 1} of 10</div>
                            <div className="question-text">{q.question}</div>
                            <div className="options-list">
                                {q.options.map((option, optIdx) => {
                                    let className = 'option-btn';
                                    if (result) {
                                        if (questionResult?.correctAnswer === optIdx) className += ' correct';
                                        else if (questionResult?.yourAnswer === optIdx && !questionResult?.isCorrect)
                                            className += ' wrong';
                                    } else if (answers[q.id] === optIdx) {
                                        className += ' selected';
                                    }

                                    return (
                                        <button
                                            key={optIdx}
                                            className={className}
                                            onClick={() => selectAnswer(q.id, optIdx)}
                                            disabled={!!result}
                                        >
                                            <span className="option-letter">
                                                {String.fromCharCode(65 + optIdx)}
                                            </span>
                                            {option}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}

                {/* Submit Button */}
                {!result && (
                    <div className="flex justify-center mt-6">
                        <button
                            className="btn btn-primary btn-lg"
                            onClick={() => handleSubmit(false)}
                            disabled={submitting}
                            id="submit-aptitude-btn"
                        >
                            {submitting ? (
                                <>
                                    <span className="spinner"></span> Submitting...
                                </>
                            ) : (
                                `Submit Test (${Object.keys(answers).length}/10 answered)`
                            )}
                        </button>
                    </div>
                )}
            </div>
        </>
    );
}
