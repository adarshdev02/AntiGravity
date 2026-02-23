const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Application = require('../models/Application');
const aptitudeQuestions = require('../data/aptitudeQuestions');
const codingQuestion = require('../data/codingQuestion');

// GET /api/test/aptitude — Get aptitude questions (without answers)
router.get('/aptitude', auth, (req, res) => {
    const questionsWithoutAnswers = aptitudeQuestions.map(({ correctAnswer, ...q }) => q);
    res.json({
        questions: questionsWithoutAnswers,
        totalQuestions: questionsWithoutAnswers.length,
        passingScore: 7,
        timeLimit: 600, // 10 minutes in seconds
    });
});

// POST /api/test/aptitude/:applicationId — Submit aptitude answers
router.post('/aptitude/:applicationId', auth, async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { answers } = req.body; // Array of answer indices

        // Find application  
        const application = await Application.findOne({
            _id: applicationId,
            userId: req.user.id,
        }).populate('jobId');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (!application.isShortlisted) {
            return res.status(400).json({ message: 'You are not shortlisted for this job' });
        }

        if (application.aptitudeScore !== null) {
            return res.status(400).json({
                message: 'Aptitude test already submitted',
                score: application.aptitudeScore,
                passed: application.aptitudePassed,
            });
        }

        if (!answers || !Array.isArray(answers) || answers.length !== 10) {
            return res.status(400).json({ message: 'Please answer all 10 questions' });
        }

        // Calculate score
        let score = 0;
        const results = aptitudeQuestions.map((question, index) => {
            const isCorrect = answers[index] === question.correctAnswer;
            if (isCorrect) score++;
            return {
                questionId: question.id,
                question: question.question,
                yourAnswer: answers[index],
                correctAnswer: question.correctAnswer,
                isCorrect,
            };
        });

        const passed = score >= 7;

        // Update application
        application.aptitudeScore = score;
        application.aptitudePassed = passed;
        application.aptitudeAnswers = answers;
        application.currentStage = passed ? 'coding' : 'completed';
        application.overallResult = passed ? 'aptitude_passed' : 'aptitude_failed';
        await application.save();

        res.json({
            message: passed
                ? `🎉 You passed the aptitude test with ${score}/10! Proceed to the coding challenge.`
                : `❌ You scored ${score}/10. You need at least 7/10 to pass.`,
            score,
            totalQuestions: 10,
            passed,
            results,
            application,
        });
    } catch (err) {
        console.error('Aptitude submit error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/test/coding — Get coding question
router.get('/coding', auth, (req, res) => {
    // Send question without test cases (only examples)
    const { testCases, ...questionData } = codingQuestion;
    res.json(questionData);
});

// POST /api/test/coding/:applicationId — Submit coding answer
router.post('/coding/:applicationId', auth, async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { code } = req.body;

        // Find application
        const application = await Application.findOne({
            _id: applicationId,
            userId: req.user.id,
        }).populate('jobId');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        if (!application.aptitudePassed) {
            return res.status(400).json({ message: 'You must pass the aptitude test first' });
        }

        if (application.codingPassed !== null) {
            return res.status(400).json({
                message: 'Coding challenge already submitted',
                passed: application.codingPassed,
            });
        }

        if (!code || !code.trim()) {
            return res.status(400).json({ message: 'Code submission is required' });
        }

        // Evaluate the code against test cases
        let passedTests = 0;
        const totalTests = codingQuestion.testCases.length;
        const testResults = [];

        for (const testCase of codingQuestion.testCases) {
            try {
                // Create a sandboxed function from user code
                const userFunction = new Function(`
          ${code}
          return twoSum(${JSON.stringify(testCase.input.nums)}, ${testCase.input.target});
        `);

                const result = userFunction();

                // Check if result matches expected (order doesn't matter for two sum)
                const isCorrect =
                    Array.isArray(result) &&
                    result.length === 2 &&
                    ((result[0] === testCase.expected[0] && result[1] === testCase.expected[1]) ||
                        (result[0] === testCase.expected[1] && result[1] === testCase.expected[0]));

                if (isCorrect) passedTests++;

                testResults.push({
                    input: testCase.input,
                    expected: testCase.expected,
                    got: result,
                    passed: isCorrect,
                });
            } catch (evalErr) {
                testResults.push({
                    input: testCase.input,
                    expected: testCase.expected,
                    got: 'Error: ' + evalErr.message,
                    passed: false,
                });
            }
        }

        const codingScore = Math.round((passedTests / totalTests) * 100);
        const codingPassed = passedTests >= Math.ceil(totalTests * 0.6); // Pass if >= 60%

        // Update application
        application.codingSubmission = code;
        application.codingPassed = codingPassed;
        application.codingScore = codingScore;
        application.currentStage = 'completed';
        application.overallResult = codingPassed ? 'selected' : 'coding_failed';
        await application.save();

        res.json({
            message: codingPassed
                ? `🎉 Congratulations! You passed the coding challenge (${passedTests}/${totalTests} test cases)!`
                : `❌ You passed ${passedTests}/${totalTests} test cases. Better luck next time!`,
            passedTests,
            totalTests,
            codingScore,
            codingPassed,
            testResults,
            application,
        });
    } catch (err) {
        console.error('Coding submit error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// GET /api/test/results/:applicationId — Get overall results
router.get('/results/:applicationId', auth, async (req, res) => {
    try {
        const application = await Application.findOne({
            _id: req.params.applicationId,
            userId: req.user.id,
        }).populate('jobId');

        if (!application) {
            return res.status(404).json({ message: 'Application not found' });
        }

        const result = {
            jobTitle: application.jobId?.title || 'Unknown',
            company: application.jobId?.company || 'Unknown',

            // Stage 1: Shortlisting
            shortlisting: {
                matchedKeywords: application.matchedKeywords,
                totalMatches: application.totalMatchCount,
                isShortlisted: application.isShortlisted,
                status: application.isShortlisted ? 'Passed ✅' : 'Failed ❌',
            },

            // Stage 2: Aptitude
            aptitude: {
                score: application.aptitudeScore,
                totalQuestions: 10,
                passed: application.aptitudePassed,
                status:
                    application.aptitudeScore === null
                        ? 'Not attempted'
                        : application.aptitudePassed
                            ? 'Passed ✅'
                            : 'Failed ❌',
            },

            // Stage 3: Coding
            coding: {
                score: application.codingScore,
                passed: application.codingPassed,
                status:
                    application.codingPassed === null
                        ? 'Not attempted'
                        : application.codingPassed
                            ? 'Passed ✅'
                            : 'Failed ❌',
            },

            // Overall
            currentStage: application.currentStage,
            overallResult: application.overallResult,
            overallVerdict: getVerdict(application.overallResult),
        };

        res.json(result);
    } catch (err) {
        console.error('Get results error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

function getVerdict(result) {
    const verdicts = {
        pending: '⏳ Application is pending',
        shortlisted: '📋 Shortlisted — Take the aptitude test',
        aptitude_passed: '🧠 Aptitude passed — Solve the coding challenge',
        aptitude_failed: '❌ Did not qualify — Aptitude score below 7/10',
        coding_passed: '💻 Coding challenge passed',
        coding_failed: '❌ Did not qualify — Coding challenge not passed',
        selected: '🎉 SELECTED — Congratulations, you have been selected!',
        rejected: '❌ Not shortlisted — Resume keywords did not match enough',
    };
    return verdicts[result] || 'Unknown status';
}

module.exports = router;
