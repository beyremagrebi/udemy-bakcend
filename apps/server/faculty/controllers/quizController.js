const Quiz = require("../models/Quiz.js");
const sanitizeHtml = require('sanitize-html');
const mongoose = require('mongoose');
const Lesson = require("../models/Lesson.js");
const {
    UniversityScholarityConfig,
} = require("../../global/models/ScholarityConfig.js");
const allowedRoles = ['company-admin', 'admin', 'utilisateur', 'instructor'];
const sanitizeOptions = {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
    allowedAttributes: {
        ...sanitizeHtml.defaults.allowedAttributes,
        'img': ['src', 'alt', 'title', 'width', 'height'],
    },
    // Allow all non-boolean attributes to be retained
    nonBooleanAttributes: ['*'],
    allowedSchemes: ['http', 'https', 'data'],  // Allow images from http, https, and data URLs
};

module.exports = {
    async createQuiz(req, res) {
        const { title, subject, questionsData, totalAttempts, totalTimeTaken, successRate, lesson, sharedSubject } = req.body;
        const { scholarityConfigId } = req.query;

        try {
            const user = req.user;
            if (!user || !allowedRoles.includes(user.role)) {
                return res.status(401).json({ message: 'Action non autorisée' });
            }

            if (!scholarityConfigId || !mongoose.Types.ObjectId.isValid(scholarityConfigId)) {
                return res.status(400).json({ message: 'scholarityConfigId est requis et doit être un ObjectId valide' });
            }

            if (lesson && !mongoose.Types.ObjectId.isValid(lesson)) {
                return res.status(400).json({ message: 'Le lesson doit être un ObjectId valide si fourni' });
            }

            // Check if a quiz with the same title already exists
            const existingQuiz = await Quiz.findOne({ title });
            if (existingQuiz) {
                return res.status(400).json({ message: 'Ce titre de quiz existe déjà. Veuillez choisir un titre différent.' });
            }

            // Sanitize and map questionsData to the embedded schema
            const questions = questionsData.map(data => ({
                question: sanitizeHtml(data.question, sanitizeOptions),
                options: data.options.map(option => ({
                    text: sanitizeHtml(option.text, sanitizeOptions),
                    correct: option.correct,
                })),
                explanation: sanitizeHtml(data.explanation || '', sanitizeOptions)
            }));

            // Create the quiz with sanitized questions
            const quiz = new Quiz({
                title,
                instructor: user._id,
                subject: subject || null,
                sharedSubject: sharedSubject || null,
                lesson: lesson || null, // Set lesson to null if not provided
                scholarityConfigId,
                questions,
                totalAttempts: totalAttempts || 0,
                totalTimeTaken: totalTimeTaken || 0,
                successRate: successRate || 0,
            });

            // Save the quiz
            const savedQuiz = await quiz.save();

            // Update the ScholarityConfig to include the new quiz
            const config = await UniversityScholarityConfig.findById(scholarityConfigId);
            if (!config) {
                return res.status(404).json({ message: 'ScholarityConfig non trouvé' });
            }
            config.quizzes.push(savedQuiz._id);
            await config.save();

            // Update the associated lesson to include the new quiz if a lesson is provided
            if (lesson) {
                const associatedLesson = await Lesson.findById(lesson);
                if (associatedLesson) {
                    associatedLesson.quizzes.push(savedQuiz._id);
                    await associatedLesson.save();
                }
            }

            return res.status(201).json({ message: 'Quiz créé avec succès.', savedQuiz });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    },
    async getQuizzes(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const quizzes = await Quiz.find({ scholarityConfigId }).populate('instructor subject');
            return res.status(200).json(quizzes);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    },

    async getQuizById(req, res) {
        try {
            const { quizId } = req.params;
            const quiz = await Quiz.findById(quizId).populate('instructor subject');
            if (!quiz) {
                return res.status(404).json({ error: 'Quiz non trouvé' });
            }
            return res.status(200).json(quiz);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    },

    async getQuizzesBySubject(req, res) {
        const { subject } = req.params;
        try {
            const quizzes = await Quiz.find({ subject }).populate('instructor subject');
            return res.status(200).json(quizzes);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    },
    async getQuizzesBySharedSubject(req, res) {
        const { sharedSubject } = req.params;
        try {
            const quizzes = await Quiz.find({ sharedSubject }).populate('instructor sharedSubject');
            return res.status(200).json(quizzes);
        } catch (error) {
            console.log(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    },
    async updateQuiz(req, res) {
        try {
            const { quizId } = req.params;
            const { title, subject, lesson, questionsData, totalAttempts, totalTimeTaken, successRate } = req.body;
            const user = req.user;

            if (!user || !allowedRoles.includes(user.role)) {
                return res.status(401).json({ message: 'Action non autorisée' });
            }

            const quiz = await Quiz.findById(quizId);
            if (!quiz) {
                return res.status(404).json({ error: 'Quiz non trouvé' });
            }

            // Check if a quiz with the same title exists, excluding the one being updated
            const existingQuiz = await Quiz.findOne({ title, _id: { $ne: quizId } });
            if (existingQuiz) {
                return res.status(400).json({ message: 'Ce titre de quiz existe déjà. Veuillez choisir un titre différent.' });
            }

            // Update quiz fields
            quiz.title = title || quiz.title;
            quiz.subject = subject || quiz.subject;

            // Update lesson if provided
            if (lesson) {
                // Remove quiz from the old lesson if it exists
                if (quiz.lesson) {
                    const oldLesson = await Lesson.findById(quiz.lesson);
                    if (oldLesson) {
                        oldLesson.quizzes = oldLesson.quizzes.filter(qId => !qId.equals(quizId));
                        await oldLesson.save();
                    }
                }

                // Add quiz to the new lesson
                const newLesson = await Lesson.findById(lesson);
                if (newLesson) {
                    newLesson.quizzes.push(quizId);
                    await newLesson.save();
                }

                quiz.lesson = lesson;
            }

            quiz.totalAttempts = totalAttempts || quiz.totalAttempts;
            quiz.totalTimeTaken = totalTimeTaken || quiz.totalTimeTaken;
            quiz.successRate = successRate || quiz.successRate;

            // Sanitize and map questionsData to the embedded schema
            quiz.questions = questionsData.map(data => ({
                question: sanitizeHtml(data.question, sanitizeOptions),
                options: data.options.map(option => ({
                    text: sanitizeHtml(option.text, sanitizeOptions),
                    correct: option.correct,
                })),
                explanation: sanitizeHtml(data.explanation, sanitizeOptions)
            }));

            await quiz.save();

            return res.status(200).json({ message: 'Quiz mis à jour avec succès.', quiz });
        } catch (error) {
            if (error.name === 'ValidationError') {
                return res.status(400).json({ message: "Veuillez renseigner tous les champs" });
            }
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    },
    async deleteQuiz(req, res) {
        const { quizId } = req.params;
        try {
            const user = req.user;
            if (!user || !allowedRoles.includes(user.role)) {
                return res.status(401).json({ message: 'Action non autorisée' });
            }

            const quiz = await Quiz.findById(quizId);
            if (!quiz) {
                return res.status(404).json({ error: 'Quiz non trouvé' });
            }

            // Remove the quiz from the associated lesson's quizzes array
            const associatedLesson = await Lesson.findById(quiz.lesson);
            if (associatedLesson) {
                associatedLesson.quizzes.pull(quizId);
                await associatedLesson.save();
            }

            // Supprimer le quiz lui-même
            await quiz.deleteOne();

            const config = await UniversityScholarityConfig.findById(quiz.scholarityConfigId);
            if (!config) {
                return res.status(404).json({ message: 'ScholarityConfig non trouvé' });
            }

            // Retirer l'ID du quiz du tableau de quizzes dans la configuration
            config.quizzes.pull(quiz._id);
            await config.save();

            return res.status(200).json({ message: 'Quiz supprimé avec succès' });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    },
}