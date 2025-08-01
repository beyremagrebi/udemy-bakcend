const QuizLMs = require("../model/quiz-lms");
const QuizResponseLms = require("../model/quiz-response-lms");

exports.createQuiz = async (req, res) => {
    try {
        const role = req.user.role;
        if (role === "student" || role === "responsable") {
            return res.status(403).send({ message: "Access denied: insufficient permissions" });
        }
        const { title, description, questions, duration, scholarityConfigId , maxAttempts} = req.body;

        if (!title || !questions || !Array.isArray(questions) || questions.length === 0 || !duration || !scholarityConfigId) {
            return res.status(400).json({ message: 'Title, questions, duration, and scholarityConfigId are required' });
        }

        const totalQuestion = questions.length;

        const quiz = new QuizLMs({
            title,
            description,
            questions,
            duration,
            scholarityConfigId,
            totalQuestion,
            maxAttempts
        });

        await quiz.save();

        res.status(201).send(quiz);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
}


exports.getAllQuizzes = async (_req, res) => {
    try {
        const { scholarityConfigId } = _req.query;

        if (!scholarityConfigId) {
            return res.status(400).send({ message: "scholarityConfigId is required in query parameters." });
        }

        const quizzes = await QuizLMs.find({ scholarityConfigId: scholarityConfigId }).select('title description duration totalQuestion createdAt');

        res.status(200).send(quizzes)
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getQuizById = async (req, res) => {
    try {
        const { quizId } = req.params;

        const quiz = await QuizLMs.findById(quizId);
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz not found' });
        }

        res.status(200).json(quiz);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};


exports.updateQuiz = async (req, res) => {
    try {
        const role = req.user.role;
        if (role === "student" || role === "responsable") {
            return res.status(403).send({ message: "Access denied: insufficient permissions" });
        }
        const { quizId } = req.params;
        const { title, description, questions, duration ,maxAttempts } = req.body;

        const quiz = await QuizLMs.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        if (title !== undefined) quiz.title = title;
        if (maxAttempts !== undefined) quiz.maxAttempts = maxAttempts;
        if (description !== undefined) quiz.description = description;
        if (Array.isArray(questions) && questions.length > 0) quiz.questions = questions;
        if (duration !== undefined) quiz.duration = duration;
        quiz.totalQuestion = quiz.questions.length;

        await quiz.save();

        res.status(200).send(quiz);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteQuiz = async (req, res) => {
    try {
        const role = req.user.role;
        if (role === "student" || role === "responsable") {
            return _res.status(403).send({ message: "Access denied: insufficient permissions" });
        }
        const { quizId } = req.params;

        const quiz = await QuizLMs.findById(quizId);
        if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

        await QuizResponseLms.deleteMany({ quizId });

        await quiz.deleteOne();

        res.json({ message: 'Quiz deleted successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

