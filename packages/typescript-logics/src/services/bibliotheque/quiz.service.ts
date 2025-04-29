import mongoose, { Model, Types } from 'mongoose';

import { ClasseModelType, ScholarityConfigModelType } from '../types/classe.service.types';
import { PaymentSharedSubjectModelTypee, QuizModelTypee, ResultQuizModelTypee, SharedSubjectModelTypee } from '../types/bibliotheque.types';
import { Request, Response } from 'express';
import sanitizeHtml from 'sanitize-html'
import { LessonModelType } from '../types/lesson.service.types';
export class QuizService<T extends string> {

 
  
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly sharedSubjectModel : Model<SharedSubjectModelTypee<T>> ;
  private readonly scholarityConfigModel : Model<ScholarityConfigModelType<T>> ;
  private readonly paymentSharedSubjectModel : Model<PaymentSharedSubjectModelTypee<T>>;
  private readonly quizModel : Model<QuizModelTypee<T>>;
  private readonly lessionModel : Model<LessonModelType<T>> ;
  private readonly quizresultModel : Model<ResultQuizModelTypee<T>> ;
  private readonly scholarityConfigType: T;

  constructor({
    
    ScholarityConfigType,
    ClasseModel,
    SharedSubjectModel,
    ScholarityConfigModel,
    PaymentSharedSubjectModel,
    QuizModel,
    LessionModel,
    QuizresultModel
 
  }: {
    ClasseModel: Model<ClasseModelType<T>>;
    SharedSubjectModel:Model<SharedSubjectModelTypee<T>>
    ScholarityConfigModel:Model<ScholarityConfigModelType<T>>
    PaymentSharedSubjectModel:Model<PaymentSharedSubjectModelTypee<T>>
    QuizModel:Model<QuizModelTypee<T>>
    LessionModel:Model<LessonModelType<T>>
    QuizresultModel:Model<ResultQuizModelTypee<T>>
    

    ScholarityConfigType: T;
  }) {
    this.scholarityConfigType = ScholarityConfigType;
    this.classeModel = ClasseModel ;
    this.sharedSubjectModel = SharedSubjectModel ;
    this.scholarityConfigModel = ScholarityConfigModel ;
    this.paymentSharedSubjectModel = PaymentSharedSubjectModel ;
    this.quizModel = QuizModel ;
    this.lessionModel = LessionModel ;
    this.quizresultModel = QuizresultModel ;

    }

    

    async createQuiz(req: Request, res: Response): Promise<Response> {
        const { title, subject, questionsData, totalAttempts, totalTimeTaken, successRate, lesson, sharedSubject } = req.body;
        const { scholarityConfigId } = req.query;
    
        try {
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
            const allowedRoles = ['company-admin', 'admin', 'utilisateur', 'instructor'];
            const user = req.user;
            if (!user || !allowedRoles.includes(user.role)) {
                return res.status(400).json({ message: 'Action non autorisée' });
            }
    
            if (!scholarityConfigId || !mongoose.Types.ObjectId.isValid(scholarityConfigId as string)) {
                return res.status(400).json({ message: 'scholarityConfigId est requis et doit être un ObjectId valide' });
            }
    
            if (lesson && !mongoose.Types.ObjectId.isValid(lesson as string)) {
                return res.status(400).json({ message: 'Le lesson doit être un ObjectId valide si fourni' });
            }
    
            // Check if a quiz with the same title already exists
            const existingQuiz = await this.quizModel.findOne({ title });
            if (existingQuiz) {
                return res.status(400).json({ message: 'Ce titre de quiz existe déjà. Veuillez choisir un titre différent.' });
            }
    
            // Sanitize and map questionsData to the embedded schema
            const questions = questionsData.map((data: any) => ({
                question: sanitizeHtml(data.question, sanitizeOptions),
                options: data.options.map((option: any) => ({
                    text: sanitizeHtml(option.text, sanitizeOptions),
                    correct: option.correct,
                })),
                explanation: sanitizeHtml(data.explanation || '', sanitizeOptions)
            }));
    
            // Create the quiz with sanitized questions
            const quiz = new this.quizModel({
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
            const config = await this.scholarityConfigModel.findById(scholarityConfigId as string);
            if (!config) {
                return res.status(404).json({ message: 'ScholarityConfig non trouvé' });
            }
            (config as any).quizzes.push(savedQuiz._id);
            await config.save();
    
            // Update the associated lesson to include the new quiz if a lesson is provided
            //  if (lesson) {
            //      const associatedLesson = await Lesson.findById(lesson);
            //      if (associatedLesson) {
            //          associatedLesson.quizzes.push(savedQuiz._id);
            //          await associatedLesson.save();
            //      }
            //  }
    
            return res.status(201).json({ message: 'Quiz créé avec succès.', savedQuiz });
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    }
    async getQuizzes(req: Request, res: Response): Promise<Response> {
        const { scholarityConfigId } = req.params;
        try {
            if (!mongoose.Types.ObjectId.isValid(scholarityConfigId)) {
                return res.status(400).json({ message: 'scholarityConfigId doit être un ObjectId valide' });
            }
    
            const quizzes = await this.quizModel.find({ scholarityConfigId }).populate('instructor subject');
            return res.status(200).json(quizzes);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    }
    async getQuizById(req: Request, res: Response): Promise<Response> {
        try {
            const { quizId } = req.params;
            if (!mongoose.Types.ObjectId.isValid(quizId)) {
                return res.status(400).json({ message: 'quizId doit être un ObjectId valide' });
            }
    
            const quiz = await this.quizModel.findById(quizId).populate('instructor subject');
            if (!quiz) {
                return res.status(404).json({ error: 'Quiz non trouvé' });
            }
            return res.status(200).json(quiz);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    }
    async getQuizzesBySharedSubject(req: Request, res: Response): Promise<Response> {
        const { sharedSubject } = req.params;
        try {
            const quizzes = await this.quizModel.find({ sharedSubject }).populate('instructor sharedSubject');
            return res.status(200).json(quizzes);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    }
    async getQuizzesBySubject(req: Request, res: Response): Promise<Response> {
        const { subject } = req.params;
        try {
            const quizzes = await this.quizModel.find({ subject }).populate('instructor subject');
            return res.status(200).json(quizzes);
        } catch (error) {
            console.error(error);
            return res.status(500).json({ error: 'Erreur interne du serveur' });
        }
    }

async updateQuiz(req: Request, res: Response): Promise<Response> {
    try {
        const { quizId } = req.params;
        const { title, subject, lesson, questionsData, totalAttempts, totalTimeTaken, successRate } = req.body;
        const user = req.user;

        const allowedRoles = ['company-admin', 'admin', 'utilisateur', 'instructor'];
        if (!user || !allowedRoles.includes(user.role)) {
            return res.status(401).json({ message: 'Action non autorisée' });
        }

        if (!mongoose.Types.ObjectId.isValid(quizId)) {
            return res.status(400).json({ message: 'quizId doit être un ObjectId valide' });
        }

        const quiz = await this.quizModel.findById(quizId);
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz non trouvé' });
        }

        // Check if a quiz with the same title exists, excluding the one being updated
        const existingQuiz = await this.quizModel.findOne({ title, _id: { $ne: quizId } });
        if (existingQuiz) {
            return res.status(400).json({ message: 'Ce titre de quiz existe déjà. Veuillez choisir un titre différent.' });
        }

        // Update quiz fields
        quiz.title = title || quiz.title;
        quiz.subject = subject || quiz.subject;

        // Update lesson if provided
        // if (lesson) {
        //     // Remove quiz from the old lesson if it exists
        //     if (quiz.lesson) {
        //         const oldLesson = await this.lessonModel.findById(quiz.lesson);
        //         if (oldLesson) {
        //             oldLesson.quizzes = oldLesson.quizzes.filter(qId => !qId.equals(quizId));
        //             await oldLesson.save();
        //         }
        //     }

        //     // Add quiz to the new lesson
        //     const newLesson = await this.lessonModel.findById(lesson);
        //     if (newLesson) {
        //         newLesson.quizzes.push(quizId);
        //         await newLesson.save();
        //     }

        //     quiz.lesson = lesson;
        // }

        quiz.totalAttempts = totalAttempts || quiz.totalAttempts;
        quiz.totalTimeTaken = totalTimeTaken || quiz.totalTimeTaken;
        quiz.successRate = successRate || quiz.successRate;

        // Sanitize and map questionsData to the embedded schema
        const sanitizeOptions = {
            allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img']),
            allowedAttributes: {
                ...sanitizeHtml.defaults.allowedAttributes,
                'img': ['src', 'alt', 'title', 'width', 'height'],
            },
            nonBooleanAttributes: ['*'],
            allowedSchemes: ['http', 'https', 'data'],
        };
        quiz.questions = questionsData.map((data: any) => ({
            question: sanitizeHtml(data.question, sanitizeOptions),
            options: data.options.map((option: any) => ({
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
}
async deleteQuiz(req: Request, res: Response): Promise<Response> {
    const { quizId } = req.params;
    try {
        const user = req.user;
        const allowedRoles = ['company-admin', 'admin', 'utilisateur', 'instructor'];
        if (!user || !allowedRoles.includes(user.role)) {
            return res.status(401).json({ message: 'Action non autorisée' });
        }

        if (!mongoose.Types.ObjectId.isValid(quizId)) {
            return res.status(400).json({ message: 'quizId doit être un ObjectId valide' });
        }

        const quiz = await this.quizModel.findById(quizId);
        if (!quiz) {
            return res.status(404).json({ error: 'Quiz non trouvé' });
        }

        // Remove the quiz from the associated lesson's quizzes array
        // const associatedLesson = await this.lessonModel.findById(quiz.lesson);
        // if (associatedLesson) {
        //     associatedLesson.quizzes.pull(quizId);
        //     await associatedLesson.save();
        // }

        // Delete the quiz itself
        await quiz.deleteOne();

        const config = await this.scholarityConfigModel.findById(quiz.scholarityConfigId);
        if (!config) {
            return res.status(404).json({ message: 'ScholarityConfig non trouvé' });
        }

        config.quizzes = config.quizzes.filter(qId => !qId.equals(quiz._id));

        
        await config.save();

        return res.status(200).json({ message: 'Quiz supprimé avec succès' });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Erreur interne du serveur' });
    }
}

async submitQuizResult(req: Request, res: Response): Promise<Response> {
    try {
        const { studentId, quizId, answers, timeTaken } = req.body
        const user = req.user

        if (!user || user._id.toString() !== studentId) {
            return res.status(401).json({ message: "Action non autorisée" })
        }

        const quiz = await this.quizModel.findById(quizId).populate("subject")
        if (!quiz) {
            return res.status(404).json({ message: "Quiz non trouvé" })
        }
        const lesson = await this.lessionModel.findOne({ quizzes: quizId })
        if (!lesson && quiz.lesson) {
            return res.status(404).json({ message: "Leçon non trouvée" })
        }

        const previousResults = await this.quizresultModel.find({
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
        const newResult = new this.quizresultModel({
            student: studentId,
            quiz: quizId,
            score,
            percentage: isNaN(studentSuccessRate) ? 0 : studentSuccessRate,
            timeTaken: actualTimeTaken,
            subject: quiz.subject,
            sharedSubject: quiz.sharedSubject,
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
                    const quizResult = await this.quizresultModel.findOne({
                        student: studentId,
                        quiz: quizId,
                    })
                    return quizResult && quizResult.achieved === "Réussi"
                })
            ).then((results) => results.every((passed) => passed))

            // If all quizzes are passed, unlock the next lesson
            if (quizzesPassed) {
                const nextLesson = await this.lessionModel.findOne({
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

async startQuiz(req: Request, res: Response): Promise<Response> {
    try {
        const { studentId } = req.body
        const { quizId } = req.params

        // Fetch the quiz details (including totalAttempts)
        const quiz = await this.quizModel.findById(quizId)
        if (!quiz) {
            return res.status(404).json({ message: "Quiz not found" })
        }

        // Check if the student has already taken the quiz and the number of attempts
        const previousResults = await this.quizresultModel.find({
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
async getResultsByQuizId(req: Request, res: Response): Promise<Response> {
    try {
        const { quizId } = req.params
        const studentId = req.user!._id // Assuming user information is attached to the request

        // Fetch results for the specific quiz and student
        const results = await this.quizresultModel.find({
            quiz: quizId,
            student: studentId,
        }).populate("student quiz subject sharedSubject")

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
async getMostRecentResultByQuizId(req: Request, res: Response): Promise<Response> {
    try {
        const { quizId } = req.params
        const studentId = req.user!._id // Assuming user information is attached to the request

        // Fetch the most recent result for the specific quiz and student
        const result = await this.quizresultModel.findOne({ quiz: quizId, student: studentId })
            .sort({ createdAt: -1 }) // Sort by creation date in descending order
            .populate("student quiz subject sharedSubject")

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

async getResultsByStudent(req: Request, res: Response): Promise<Response> {
  try {
      const studentId = req.user!._id 

      const results = await this.quizresultModel.find({ student: studentId }).populate(
          "student quiz subject sharedSubject"
      )



      return res.status(200).json(results)
  } catch (error) {
      console.error("Error fetching results by student:", error)
      return res.status(500).json({ error: "Erreur interne du serveur" })
  }
}
// async getStudentsQuizzes(req: Request, res: Response): Promise<Response> {
//     const { subject } = req.query;
//     const { classId } = req.params;
  
//     if (!classId) {
//       return res.status(400).json({ message: 'Missing classId in parameters' });
//     }
  
//     try {
//       const classe = await this.classeModel.findById(classId)
//         .populate('students')
//         .lean();
  
//       if (!classe) {
//         return res.status(404).json({ message: 'Class not found' });
//       }
  
//       const studentIds = classe.students.map(student => student._id);
  
//       const quizQuery = subject ? { subject } : {};
  
//       const [quizzes, results] = await Promise.all([
//         this.quizModel.find(quizQuery).lean(),
//         this.quizresultModel.find({ student: { $in: studentIds } }).lean(),
//       ]);
  
//       const resultsByStudent = new Map();
//       results.forEach(result => {
//         const sid = result.student.toString();
//         if (!resultsByStudent.has(sid)) resultsByStudent.set(sid, []);
//         resultsByStudent.get(sid).push(result);
//       });
  
//       const response = classe.students.map(student => {
//         const studentResults = resultsByStudent.get(student._id.toString()) || [];
  
//         const resultsByQuiz = studentResults.reduce((acc, result) => {
//           const quizId = result.quiz.toString();
//           if (!acc[quizId]) acc[quizId] = [];
//           acc[quizId].push(result);
//           return acc;
//         }, {});
  
//         const studentQuizData = quizzes.map(quiz => {
//           const quizResults = resultsByQuiz[quiz._id.toString()] || [];
  
//           const successfulResult = quizResults.find(r => r.achieved === 'Réussi');
  
//           const bestResult = successfulResult || quizResults.reduce((best, current) => {
//             return (current.percentage > (best?.percentage || 0)) ? current : best;
//           }, null);
  
//           const totalAttempts = quizResults.length > 0 ? quizResults[quizResults.length - 1].attempts : 0;
  
//           return {
//             quizId: quiz._id,
//             quizTitle: quiz.title,
//             completed: !!bestResult,
//             bestResult: bestResult
//               ? {
//                   percentage: bestResult.percentage,
//                   timeTaken: bestResult.timeTaken,
//                   result: bestResult.achieved,
//                 }
//               : null,
//             totalAttempts,
//           };
//         });
  
//         const completedQuizzesCount = studentQuizData.filter(q => q.completed).length;
  
//         return {
//           studentId: student._id,
//           studentName: `${student.firstName} ${student.lastName}`,
//           quizzes: studentQuizData,
//           completedQuizzesCount,
//           incompleteQuizzesCount: quizzes.length - completedQuizzesCount,
//         };
//       });
  
//       res.status(200).json(response);
//     } catch (error) {
//       console.error("Error in getStudentsQuizzes:", error);
//       res.status(500).json({ message: 'Error fetching students and quizzes', error: error.message });
//     }
//   };
  
}

  
    
    
  



export default QuizService;
