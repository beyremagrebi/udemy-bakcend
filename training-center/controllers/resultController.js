const Result = require('../models/Result');
const Quiz = require('../models/Quiz');

const submitQuizResult = async (req, res) => {
    try {
        const { studentId, quizId, answers, timeTaken } = req.body;
        const user = req.user;

        if (!user || user._id.toString() !== studentId) {
            return res.status(401).json({ message: 'Action non autorisée' });
        }

        const quiz = await Quiz.findById(quizId).populate('subject');
        if (!quiz) {
            return res.status(404).json({ message: 'Quiz non trouvé' });
        }

        // Check if the student has already taken the quiz and the number of attempts
        const previousResults = await Result.find({ student: studentId, quiz: quizId });
        if (previousResults.length >= quiz.totalAttempts) {
            return res.status(403).json({ message: 'Nombre maximum de tentatives atteint' });
        }

        // Calculate the score
        let score = 0;
        const result = quiz.questions.map((question, index) => {
            const correctOption = question.options.find(option => option.correct);
            const studentAnswer = answers[index];
            const isCorrect = correctOption && studentAnswer && correctOption.text === studentAnswer.text;

            if (isCorrect) score += 1;

            return {
                question: question.question,
                correctAnswer: correctOption ? correctOption.text : null,
                studentAnswer: studentAnswer ? studentAnswer.text : null,
                isCorrect: isCorrect
            };
        });

        // Calculate the student's success rate
        const totalQuestions = quiz.questions.length;
        const studentSuccessRate = (score / totalQuestions) * 100;

        // Determine pass/fail status
        const achieved = studentSuccessRate >= quiz.successRate ? 'Pass' : 'Fail';

        // Calculate actual time taken by the student
        const totalTimeInSeconds = quiz.totalTimeTaken * 60; // Convert totalTimeTaken from minutes to seconds
        const actualTimeTaken = Math.min(timeTaken, totalTimeInSeconds); // Ensure timeTaken does not exceed totalTimeInSeconds

        // Check if the student exceeded the allowed time
        const exceededTimeLimit = timeTaken > totalTimeInSeconds;

        // Save the result
        const newResult = new Result({
            student: studentId,
            quiz: quizId,
            score,
            percentage: studentSuccessRate,
            timeTaken: actualTimeTaken,
            subject: quiz.subject,
            result,
            attempts: previousResults.length + 1,
            achieved,
        });

        await newResult.save();

        // Prepare response based on whether time limit was exceeded
        let responseMessage = 'Résultat du quiz soumis avec succès';
        if (exceededTimeLimit) {
            responseMessage = 'Temps de réalisation du quiz dépassé';
        }

        return res.status(201).json({
            message: responseMessage,
            result: newResult
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Erreur interne du serveur' });
    }
};

const getQuizResult = async (req, res) => {
    try {
        const { resultId } = req.params;
        const result = await Result.findById(resultId).populate('student quiz subject');
        if (!result) {
            return res.status(404).json({ error: 'Résultat non trouvé' });
        }
        return res.status(200).json(result);
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Erreur interne du serveur' });
    }
};

module.exports = { submitQuizResult, getQuizResult };
