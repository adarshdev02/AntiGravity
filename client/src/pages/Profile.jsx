import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import Navbar from '../components/Navbar';

export default function Profile() {
    const { user, updateUser } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [skills, setSkills] = useState([]);
    const [skillInput, setSkillInput] = useState('');
    const [resumeFile, setResumeFile] = useState(null);
    const [resumeKeywords, setResumeKeywords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });
    const [dragOver, setDragOver] = useState(false);
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const res = await api.get('/profile');
            setName(res.data.name || '');
            setPhone(res.data.phone || '');
            setSkills(res.data.skills || []);
            setResumeKeywords(res.data.resumeKeywords || []);
            if (res.data.resumePath) {
                setResumeFile({ name: 'Resume uploaded ✓' });
            }
        } catch (err) {
            console.error('Fetch profile error:', err);
        }
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        if (!name.trim()) {
            setMessage({ type: 'error', text: 'Name is required' });
            return;
        }

        setLoading(true);
        setMessage({ type: '', text: '' });

        try {
            const res = await api.post('/profile', { name, phone, skills });
            updateUser({ ...user, name: res.data.user.name, profileCompleted: true });
            setMessage({ type: 'success', text: 'Profile saved successfully!' });
        } catch (err) {
            setMessage({
                type: 'error',
                text: err.response?.data?.message || 'Failed to save profile',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleResumeUpload = async (file) => {
        if (!file) return;
        if (file.type !== 'application/pdf') {
            setMessage({ type: 'error', text: 'Only PDF files are accepted' });
            return;
        }

        setUploadLoading(true);
        setMessage({ type: '', text: '' });

        const formData = new FormData();
        formData.append('resume', file);

        try {
            const res = await api.post('/profile/upload-resume', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setResumeFile(file);
            setResumeKeywords(res.data.keywords || []);
            setMessage({
                type: 'success',
                text: `Resume uploaded! ${res.data.keywordsCount} keywords extracted.`,
            });
        } catch (err) {
            setMessage({
                type: 'error',
                text: err.response?.data?.message || 'Failed to upload resume',
            });
        } finally {
            setUploadLoading(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        handleResumeUpload(file);
    };

    const addSkill = (e) => {
        if (e.key === 'Enter' || e.key === ',') {
            e.preventDefault();
            const skill = skillInput.trim().toLowerCase();
            if (skill && !skills.includes(skill)) {
                setSkills([...skills, skill]);
            }
            setSkillInput('');
        }
    };

    const removeSkill = (skillToRemove) => {
        setSkills(skills.filter((s) => s !== skillToRemove));
    };

    return (
        <>
            <Navbar />
            <div className="page-container">
                <div className="page-header">
                    <h1>👤 Your Profile</h1>
                    <p>Complete your profile and upload your resume to apply for jobs</p>
                </div>

                {message.text && (
                    <div className={`alert alert-${message.type}`}>
                        {message.type === 'success' ? '✅' : '⚠️'} {message.text}
                    </div>
                )}

                <div className="profile-grid">
                    {/* Left Column — Personal Info */}
                    <div className="card">
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 20 }}>
                            Personal Information
                        </h2>
                        <form onSubmit={handleSaveProfile}>
                            <div className="form-group">
                                <label>Full Name *</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    id="name-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    className="form-input"
                                    value={user?.email || ''}
                                    disabled
                                    style={{ opacity: 0.6 }}
                                />
                            </div>

                            <div className="form-group">
                                <label>Phone Number</label>
                                <input
                                    type="tel"
                                    className="form-input"
                                    placeholder="+91 98765 43210"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    id="phone-input"
                                />
                            </div>

                            <div className="form-group">
                                <label>Skills (press Enter to add)</label>
                                <div className="skills-input-wrapper" onClick={() => document.getElementById('skill-input')?.focus()}>
                                    {skills.map((skill) => (
                                        <span key={skill} className="skill-chip">
                                            {skill}
                                            <button type="button" onClick={() => removeSkill(skill)}>×</button>
                                        </span>
                                    ))}
                                    <input
                                        id="skill-input"
                                        type="text"
                                        className="skills-text-input"
                                        placeholder={skills.length === 0 ? 'e.g. react, python, sql...' : 'Add more...'}
                                        value={skillInput}
                                        onChange={(e) => setSkillInput(e.target.value)}
                                        onKeyDown={addSkill}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-full"
                                disabled={loading}
                                id="save-profile-btn"
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner"></span> Saving...
                                    </>
                                ) : (
                                    '💾 Save Profile'
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Right Column — Resume Upload */}
                    <div className="card">
                        <h2 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: 20 }}>
                            Resume Upload
                        </h2>

                        {resumeFile ? (
                            <div className="upload-success mb-4">
                                📄 {resumeFile.name || 'Resume uploaded'}
                            </div>
                        ) : null}

                        <div
                            className={`upload-area ${dragOver ? 'drag-over' : ''}`}
                            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                            onDragLeave={() => setDragOver(false)}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {uploadLoading ? (
                                <>
                                    <span className="spinner" style={{ width: 30, height: 30, margin: '0 auto 12px' }}></span>
                                    <p>Uploading & parsing...</p>
                                </>
                            ) : (
                                <>
                                    <span className="upload-icon">📤</span>
                                    <p><strong>Drag & drop</strong> your resume PDF here</p>
                                    <p className="upload-hint">or click to browse • PDF only • Max 5MB</p>
                                </>
                            )}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".pdf"
                                onChange={(e) => handleResumeUpload(e.target.files[0])}
                                style={{ display: 'none' }}
                                id="resume-file-input"
                            />
                        </div>

                        {resumeKeywords.length > 0 && (
                            <div className="mt-4">
                                <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: 10, color: 'var(--text-secondary)' }}>
                                    Extracted Keywords ({resumeKeywords.length})
                                </h3>
                                <div className="job-card-keywords">
                                    {resumeKeywords.map((kw) => (
                                        <span key={kw} className="keyword-tag">{kw}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        <button
                            className="btn btn-primary btn-full mt-4"
                            onClick={() => navigate('/dashboard')}
                            id="go-to-jobs-btn"
                        >
                            Browse Jobs →
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
