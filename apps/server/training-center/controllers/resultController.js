const Result = require("../models/Result")
const Quiz = require("../models/Quiz")
const Lesson = require("../models/Lesson")
const Classe = require("../models/Classe")

const submitQuizResult = async (req, res) => {
  try {
    const { studentId, quizId, answers, timeTaken } = req.body
    const user = req.user

    if (!user || user._id.toString() !== studentId) {
      return res.status(401).json({ message: "Action non autorisée" })
    }

    const quiz = await Quiz.findById(quizId).populate("subject")
    if (!quiz) {
      return res.status(404).json({ message: "Quiz non trouvé" })
    }

    const lesson = await Lesson.findOne({ quizzes: quizId })
    if (!lesson && quiz.lesson) {
      return res.status(404).json({ message: "Leçon non trouvée" })
    }

    const previousResults = await Result.find({
      student: studentId,
      quiz: quizId,
    })

    // Calculate the score
    let score = 0
    const result = quiz.questions.map((question, index) => {
      const correctOptions = question.options
        .filter((option) => option.correct)
        .map((option) => option.text)
      const studentAnswer = answers[index]

      // Check if the student answer is correct
      const isCorrect = Array.isArray(studentAnswer)
        ? correctOptions.sort().toString() === studentAnswer.sort().toString()
        : correctOptions.length === 1 && studentAnswer === correctOptions[0]

      if (isCorrect) score += 1

      return {
        question: question.question,
        correctAnswer:
          correctOptions.length > 0 ? correctOptions.join(", ") : null,
        studentAnswer: Array.isArray(studentAnswer)
          ? studentAnswer.join(", ")
          : studentAnswer,
        isCorrect: isCorrect,
      }
    })

    // Calculate the student's success rate
    const totalQuestions = quiz.questions.length
    const studentSuccessRate = (score / totalQuestions) * 100

    // Determine pass/fail status
    const achieved =
      studentSuccessRate >= quiz.successRate ? "Réussi" : "Échoué"

    // Calculate actual time taken by the student
    const totalTimeInSeconds = quiz.totalTimeTaken * 60 // Convert totalTimeTaken from minutes to seconds
    const actualTimeTaken = Math.min(timeTaken, totalTimeInSeconds) // Ensure timeTaken does not exceed totalTimeInSeconds

    // Check if the student exceeded the allowed time
    const exceededTimeLimit = timeTaken > totalTimeInSeconds
    // Save the result
    const newResult = new Result({
      student: studentId,
      quiz: quizId,
      score,
      percentage: isNaN(studentSuccessRate) ? 0 : studentSuccessRate,
      timeTaken: actualTimeTaken,
      subject: quiz.subject,
      result,
      attempts: previousResults.length + 1,
      achieved,
    })

    await newResult.save()

    // // Fetch all quizzes in the lesson
    // const allResults = await Result.find({
    //   student: studentId,
    //   quiz: { $in: lesson.quizzes },
    // })
    if (lesson) {
      // Check if all quizzes have been passed
      const quizzesPassed = await Promise.all(
        lesson.quizzes.map(async (quizId) => {
          const quizResult = await Result.findOne({
            student: studentId,
            quiz: quizId,
          })
          return quizResult && quizResult.achieved === "Réussi"
        })
      ).then((results) => results.every((passed) => passed))

      // If all quizzes are passed, unlock the next lesson
      if (quizzesPassed) {
        const nextLesson = await Lesson.findOne({
          _id: { $gt: lesson._id },
          isLocked: true,
        }).sort({ _id: 1 })
        if (nextLesson) {
          nextLesson.isLocked = false
          await nextLesson.save()
        }
      }
    }

    // Prepare response based on whether time limit was exceeded
    let responseMessage = "Résultat du quiz soumis avec succès"
    if (exceededTimeLimit) {
      responseMessage = "Temps de réalisation du quiz dépassé"
    }

    return res.status(201).json({
      message: responseMessage,
      result: newResult,
    })
  } catch (error) {
    console.error("Error submitting quiz result:", error)
    return res.status(500).json({ error: "Erreur interne du serveur" })
  }
}

const startQuiz = async (req, res) => {
  try {
    const { studentId } = req.body
    const { quizId } = req.params

    // Fetch the quiz details (including totalAttempts)
    const quiz = await Quiz.findById(quizId)
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" })
    }

    // Check if the student has already taken the quiz and the number of attempts
    const previousResults = await Result.find({
      student: studentId,
      quiz: quizId,
    })
    if (previousResults.length >= quiz.totalAttempts) {
      return res
        .status(403)
        .json({ message: "Nombre maximum de tentatives atteint" })
    }

    // If not reached max attempts, allow the student to proceed
    return res.status(200).json({ message: "Quiz can be started" })
  } catch (error) {
    console.error("Error starting quiz:", error)
    return res.status(500).json({ message: "Internal Server Error" })
  }
}

const getResultsByQuizId = async (req, res) => {
  try {
    const { quizId } = req.params
    const studentId = req.user._id // Assuming user information is attached to the request

    // Fetch results for the specific quiz and student
    const results = await Result.find({
      quiz: quizId,
      student: studentId,
    }).populate("student quiz subject")

    if (!results.length) {
      return res
        .status(404)
        .json({ error: "Aucun résultat trouvé pour ce quiz" })
    }

    return res.status(200).json(results)
  } catch (error) {
    console.error("Error fetching results by quizId:", error)
    return res.status(500).json({ error: "Erreur interne du serveur" })
  }
}

const getMostRecentResultByQuizId = async (req, res) => {
  try {
    const { quizId } = req.params
    const studentId = req.user._id // Assuming user information is attached to the request

    // Fetch the most recent result for the specific quiz and student
    const result = await Result.findOne({ quiz: quizId, student: studentId })
      .sort({ createdAt: -1 }) // Sort by creation date in descending order
      .populate("student quiz subject")

    if (!result) {
      return res
        .status(404)
        .json({ error: "Aucun résultat trouvé pour ce quiz" })
    }

    return res.status(200).json(result)
  } catch (error) {
    console.error("Error fetching most recent result by quizId:", error)
    return res.status(500).json({ error: "Erreur interne du serveur" })
  }
}


const getResultsByStudent = async (req, res) => {
  try {
      const studentId = req.user._id // Assuming user is authenticated and user info is attached to the request

      const results = await Result.find({ student: studentId }).populate(
          "student quiz subject"
      )



      return res.status(200).json(results)
  } catch (error) {
      console.error("Error fetching results by student:", error)
      return res.status(500).json({ error: "Erreur interne du serveur" })
  }
}
const getStudentsQuizzes = async (req, res) => {
  const { subject } = req.query;

  try {
    const classId = req.params.classId;

    // Fetch the class with students and subjects
    const classe = await Classe.findById(classId)
      .populate('students')
      .populate('subjects_instructors.subject');

    if (!classe) {
      return res.status(404).json({ message: 'Class not found' });
    }

    // Fetch all quizzes for the subjects in the class
    const quizzes = await Quiz.find({ subject });

    // Fetch all results for the students in the class
    const studentIds = classe.students.map(student => student._id);
    const results = await Result.find({ student: { $in: studentIds } });

    // Prepare the response
    const response = classe.students.map(student => {
      const studentResults = results.filter(result => result.student.equals(student._id));

      // Group results by quiz ID
      const resultsByQuiz = studentResults.reduce((acc, result) => {
        if (!acc[result.quiz]) {
          acc[result.quiz] = [];
        }
        acc[result.quiz].push(result);
        return acc;
      }, {});

      // Calculate completed and incomplete quizzes
      const completedQuizzes = quizzes.filter(quiz => {
        const quizResults = resultsByQuiz[quiz._id] || [];
        return quizResults.some(result => result.achieved === 'Réussi');
      });

      const incompleteQuizzes = quizzes.filter(quiz => {
        const quizResults = resultsByQuiz[quiz._id] || [];
        return quizResults.length === 0 || !quizResults.some(result => result.achieved === 'Réussi');
      });

      return {
        studentId: student._id,
        studentName: student.firstName + ' ' + student.lastName,
        quizzes: quizzes.map(quiz => {
          const quizResults = resultsByQuiz[quiz._id] || [];

          // Find the successful result (Réussi)
          const successfulResult = quizResults.find(result => result.achieved === 'Réussi');

          // If no successful result, find the result with the highest percentage
          const bestResult = successfulResult || quizResults.reduce((best, current) => {
            return (current.percentage > (best?.percentage || 0)) ? current : best;
          }, null);
          console.log("quiz result", quizResults);
          // Calculate total attempts for the quiz
          const totalAttempts = quizResults[quizResults.length - 1]?.attempts;

          return {
            quizId: quiz._id,
            quizTitle: quiz.title,
            completed: !!bestResult, // Quiz is completed if there's any result
            bestResult: bestResult ? {
              percentage: bestResult.percentage, // Percentage of the best result
              timeTaken: bestResult.timeTaken, // Time taken for the best attempt
              result: bestResult.achieved, // Result status (e.g., 'Réussi' or 'Échoué')
            } : null,
            totalAttempts: totalAttempts, // Total number of attempts for the quiz
          };
        }),
        completedQuizzesCount: completedQuizzes.length, // Length of completed quizzes
        incompleteQuizzesCount: incompleteQuizzes.length, // Length of incomplete quizzes
      };
    });

    res.status(200).json(response);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students and quizzes', error: error.message });
  }
};

module.exports = {
  submitQuizResult,
  startQuiz,
  getResultsByQuizId,
  getMostRecentResultByQuizId,
  getResultsByStudent,
  getStudentsQuizzes
}
