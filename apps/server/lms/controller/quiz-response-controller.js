const QuizLMs = require("../model/quiz-lms");
const QuizResponseLms = require("../model/quiz-response-lms");
const { updateProgressAndUnlockSession } = require("../utils/progress-update");

exports.getQuizResponsesByUser = async (req, res) => {
  try {
    const userId = req.user._id;

    const responses = await QuizResponseLms.find({ userId })
      .populate('quizId', 'title description duration')
      .sort({ submittedAt: -1 });

    res.status(200).json({
      total: responses.length,
      responses,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};


exports.startQuiz = async (req, res) => {
    try {
        const { quizId } = req.params;
        const userId = req.user._id;

        const quiz = await QuizLMs.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        // Count previous attempts
        const attemptCount = await QuizResponseLms.countDocuments({ userId, quizId });

        if (attemptCount >= quiz.maxAttempts) {
            return res.status(403).json({ message: `Maximum attempts (${quiz.maxAttempts}) reached.` });
        }

        // Check if there's an ongoing attempt (not yet submitted)
        const existingAttempt = await QuizResponseLms.findOne({
            userId,
            quizId,
            scorePercent: null
        });

        if (existingAttempt) {
            return res.status(400).json({ message: 'You already have an ongoing quiz attempt.' });
        }

        const startTime = new Date();
        const endTime = new Date(startTime.getTime() + quiz.duration * 1000);

        const attempt = new QuizResponseLms({
            userId,
            quizId,
            startTime,
            endTime,
            totalQuestions: quiz.questions.length,
            answers: [],
        });

        await attempt.save();

        res.status(200).json({
            startTime,
            endTime,
            duration: quiz.duration,
            quiz
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.autoSubmitQuiz = async (req, res) => {
    try {
        const { quizId } = req.params;
        const { answers } = req.body;

        const quiz = await QuizLMs.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        const quizResponse = await QuizResponseLms.findOne({
            userId: req.user._id,
            quizId,
        });

        if (!quizResponse) {
            return res.status(400).json({ message: 'Quiz not started' });
        }

        if (quizResponse.scorePercent != null) {
            return res.status(400).json({ message: 'Quiz already submitted' });
        }

        const now = new Date();
        const isLate = now > quizResponse.endTime;

        const sanitizedAnswers = quiz.questions.map((_, i) =>
            Array.isArray(answers[i]) ? answers[i] : []
        );

        let correctCount = 0;
        const detailedResults = [];

        quiz.questions.forEach((question, index) => {
            const correct = question.correctAnswers.sort().toString();
            const userAnswer = sanitizedAnswers[index].sort().toString();

            const isCorrect = correct === userAnswer;
            if (isCorrect) correctCount++;

            detailedResults.push({
                question: question.text,
                correctAnswers: question.correctAnswers,
                userAnswers: sanitizedAnswers[index],
                isCorrect,
            });
        });

        const scorePercent = (correctCount / quiz.questions.length) * 100;

        quizResponse.answers = sanitizedAnswers;
        quizResponse.correctCount = correctCount;
        quizResponse.scorePercent = scorePercent;
        quizResponse.endTime = now;
        quizResponse.submittedAt = now;
        quizResponse.isAutoSubmitted = true;

        await quizResponse.save();
        await updateProgressAndUnlockSession(req,quizId);

        return res.json({
            message: isLate ? 'Auto-submitted late' : 'Quiz auto-submitted',
            correctAnswers: correctCount,
            totalQuestions: quiz.questions.length,
            scorePercent,
            detailedResults,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};


exports.submitQuiz = async (req, res) => {
    try {
        const { quizId } = req.params;
        const { answers } = req.body;

        const quiz = await QuizLMs.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        const quizResponse = await QuizResponseLms.findOne({
            userId: req.user._id,
            quizId,
        });

        if (!quizResponse) {
            return res.status(400).json({ message: 'Quiz not started' });
        }

        if (quizResponse.scorePercent != null) {
            return res.status(400).json({ message: 'Quiz already submitted' });
        }

        const now = new Date();
        if (now > quizResponse.endTime) {
            return res.status(400).json({ message: 'Time expired. Cannot submit quiz.' });
        }

        const sanitizedAnswers = quiz.questions.map((_, i) =>
            Array.isArray(answers[i]) ? answers[i] : []
        );

        let correctCount = 0;
        const detailedResults = [];

        quiz.questions.forEach((question, index) => {
            const correct = question.correctAnswers.sort().toString();
            const userAnswer = sanitizedAnswers[index].sort().toString();

            const isCorrect = correct === userAnswer;
            if (isCorrect) correctCount++;

            detailedResults.push({
                question: question.text,
                correctAnswers: question.correctAnswers,
                userAnswers: sanitizedAnswers[index],
                isCorrect,
            });
        });

        const scorePercent = (correctCount / quiz.questions.length) * 100;

        quizResponse.answers = sanitizedAnswers;
        quizResponse.correctCount = correctCount;
        quizResponse.scorePercent = scorePercent;
        quizResponse.endTime = now;
        quizResponse.submittedAt = now;

        await quizResponse.save();
        await updateProgressAndUnlockSession(req,quizId);
        return res.json({
            message: 'Quiz submitted',
            correctAnswers: correctCount,
            totalQuestions: quiz.questions.length,
            scorePercent,
            detailedResults,
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
