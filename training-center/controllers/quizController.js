const Quiz = require('../models/Quiz');
const { CenterFormationConfig } = require('../../global/models/ScholarityConfig');
const sanitizeHtml = require('sanitize-html');

const allowedRoles = ['company-admin', 'admin', 'editor', 'instructor'];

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
    const { title, subject, questionsData, totalAttempts, totalTimeTaken, successRate } = req.body;
    try {
      const user = req.user;
      if (!user || !allowedRoles.includes(user.role)) {
        return res.status(401).json({ message: 'Action non autorisée' });
      }

      const scholarityConfigId = req.query.scholarityConfigId;
      if (!scholarityConfigId) {
        return res.status(400).json({ message: 'scholarityConfigId est requis' });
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
        subject,
        scholarityConfigId,
        questions,
        totalAttempts: totalAttempts || 0,
        totalTimeTaken: totalTimeTaken || 0,
        successRate: successRate || 0,
      });

      // Save the quiz
      const savedQuiz = await quiz.save();

      // Update the ScholarityConfig to include the new quiz
      const config = await CenterFormationConfig.findById(scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: 'ScholarityConfig non trouvé' });
      }
      config.quizzes.push(savedQuiz._id);
      await config.save();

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
  // Add this method to your quizController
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
  async updateQuiz(req, res) {
    try {
      const { quizId } = req.params;
      const { title, subject, questionsData, totalAttempts, totalTimeTaken, successRate } = req.body;
      const user = req.user;
      if (!user || !allowedRoles.includes(user.role)) {
        return res.status(401).json({ message: 'Action non autorisée' });
      }

      const quiz = await Quiz.findById(quizId);
      if (!quiz) {
        return res.status(404).json({ error: 'Quiz non trouvé' });
      }

      // Vérifier si un quiz avec le même titre existe déjà, à l'exception de celui en cours de mise à jour
      const existingQuiz = await Quiz.findOne({ title, _id: { $ne: quizId } });
      if (existingQuiz) {
        return res.status(400).json({ message: 'Ce titre de quiz existe déjà. Veuillez choisir un titre différent.' });
      }

      quiz.title = title;
      quiz.subject = subject;
      quiz.totalAttempts = totalAttempts;
      quiz.totalTimeTaken = totalTimeTaken;
      quiz.successRate = successRate;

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

      // Supprimer le quiz lui-même
      await quiz.deleteOne();

      const config = await CenterFormationConfig.findById(quiz.scholarityConfigId);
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
};
