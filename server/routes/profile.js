const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdfParse = require('pdf-parse');
const auth = require('../middleware/auth');
const User = require('../models/User');

// Stop words to remove during keyword extraction
const STOP_WORDS = new Set([
    'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
    'of', 'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been',
    'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
    'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'must',
    'this', 'that', 'these', 'those', 'i', 'me', 'my', 'we', 'our', 'you',
    'your', 'he', 'she', 'it', 'they', 'them', 'his', 'her', 'its', 'their',
    'what', 'which', 'who', 'whom', 'where', 'when', 'why', 'how',
    'not', 'no', 'nor', 'as', 'if', 'then', 'than', 'too', 'very',
    'just', 'about', 'above', 'after', 'again', 'all', 'also', 'am',
    'any', 'because', 'before', 'below', 'between', 'both', 'each',
    'few', 'more', 'most', 'other', 'over', 'own', 'same', 'so',
    'some', 'such', 'up', 'down', 'out', 'off', 'here', 'there',
    'through', 'during', 'until', 'while', 'into',
    // Common resume filler words
    'experience', 'work', 'working', 'worked', 'using', 'used', 'use',
    'project', 'projects', 'year', 'years', 'month', 'months',
    'strong', 'good', 'excellent', 'well', 'able', 'ability',
    'responsible', 'include', 'including', 'various', 'etc',
    'university', 'college', 'school', 'education', 'degree',
]);

// Configure multer for resume uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '..', 'uploads', 'resumes');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    },
});

const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'application/pdf') {
            cb(null, true);
        } else {
            cb(new Error('Only PDF files are allowed'), false);
        }
    },
});

// Extract keywords from resume text
function extractKeywords(text) {
    const words = text
        .toLowerCase()
        .replace(/[^a-z0-9+#.\s-]/g, ' ')
        .split(/\s+/)
        .filter((word) => word.length > 2 && !STOP_WORDS.has(word));

    // Keep unique words
    const unique = [...new Set(words)];
    return unique;
}

// GET /api/profile — Get current user profile
router.get('/', auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-__v');
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (err) {
        console.error('Get profile error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/profile — Update profile
router.post('/', auth, async (req, res) => {
    try {
        const { name, phone, skills } = req.body;

        const updateData = {};
        if (name) updateData.name = name;
        if (phone) updateData.phone = phone;
        if (skills) {
            updateData.skills = Array.isArray(skills)
                ? skills.map((s) => s.toLowerCase().trim()).filter(Boolean)
                : skills.split(',').map((s) => s.toLowerCase().trim()).filter(Boolean);
        }

        // Mark profile as completed if name is provided
        if (name && name.trim()) {
            updateData.profileCompleted = true;
        }

        const user = await User.findByIdAndUpdate(req.user.id, updateData, {
            new: true,
        }).select('-__v');

        res.json({ message: 'Profile updated', user });
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// POST /api/profile/upload-resume — Upload resume PDF and extract keywords
router.post('/upload-resume', auth, upload.single('resume'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'No file uploaded' });
        }

        // Parse PDF to extract text
        const pdfBuffer = fs.readFileSync(req.file.path);
        const pdfData = await pdfParse(pdfBuffer);
        const resumeText = pdfData.text;

        // Extract keywords
        const keywords = extractKeywords(resumeText);

        // Update user with resume path and keywords
        const user = await User.findByIdAndUpdate(
            req.user.id,
            {
                resumePath: req.file.path,
                resumeKeywords: keywords,
            },
            { new: true }
        ).select('-__v');

        res.json({
            message: 'Resume uploaded and parsed successfully',
            keywordsCount: keywords.length,
            keywords: keywords.slice(0, 30), // Show first 30 keywords
            user,
        });
    } catch (err) {
        console.error('Upload resume error:', err);
        res.status(500).json({ message: 'Failed to upload resume' });
    }
});

module.exports = router;
