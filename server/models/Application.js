const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
        required: true,
    },
    matchedKeywords: {
        type: [String],
        default: [],
    },
    totalMatchCount: {
        type: Number,
        default: 0,
    },
    isShortlisted: {
        type: Boolean,
        default: false,
    },
    // Aptitude round
    aptitudeScore: {
        type: Number,
        default: null,
    },
    aptitudePassed: {
        type: Boolean,
        default: null,
    },
    aptitudeAnswers: {
        type: [Number],
        default: [],
    },
    // Coding round
    codingSubmission: {
        type: String,
        default: '',
    },
    codingPassed: {
        type: Boolean,
        default: null,
    },
    codingScore: {
        type: Number,
        default: null,
    },
    // Overall
    overallResult: {
        type: String,
        enum: ['pending', 'shortlisted', 'aptitude_passed', 'aptitude_failed', 'coding_passed', 'coding_failed', 'selected', 'rejected'],
        default: 'pending',
    },
    currentStage: {
        type: String,
        enum: ['applied', 'shortlisting', 'aptitude', 'coding', 'completed'],
        default: 'applied',
    },
}, { timestamps: true });

// Prevent duplicate applications
applicationSchema.index({ userId: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
