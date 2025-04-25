import mongoose, { Model, Types } from 'mongoose';

import { ClasseModelType, ScholarityConfigModelType } from '../types/classe.service.types';
import { PaymentSharedSubjectModelTypee, QuizModelTypee, SharedSubjectModelTypee } from '../types/bibliotheque.types';
import { Request, Response } from 'express';
import sanitizeHtml from 'sanitize-html'
export class QuizService<T extends string> {

 
  
  private readonly classeModel: Model<ClasseModelType<T>>;
  private readonly sharedSubjectModel : Model<SharedSubjectModelTypee<T>> ;
  private readonly scholarityConfigModel : Model<ScholarityConfigModelType<T>> ;
  private readonly paymentSharedSubjectModel : Model<PaymentSharedSubjectModelTypee<T>>;
  private readonly quizModel : Model<QuizModelTypee<T>>;

  private readonly scholarityConfigType: T;

  constructor({
    
    ScholarityConfigType,
    ClasseModel,
    SharedSubjectModel,
    ScholarityConfigModel,
    PaymentSharedSubjectModel,
    QuizModel
 
  }: {
    ClasseModel: Model<ClasseModelType<T>>;
    SharedSubjectModel:Model<SharedSubjectModelTypee<T>>
    ScholarityConfigModel:Model<ScholarityConfigModelType<T>>
    PaymentSharedSubjectModel:Model<PaymentSharedSubjectModelTypee<T>>
    QuizModel:Model<QuizModelTypee<T>>

    

    ScholarityConfigType: T;
  }) {
    this.scholarityConfigType = ScholarityConfigType;
    this.classeModel = ClasseModel ;
    this.sharedSubjectModel = SharedSubjectModel ;
    this.scholarityConfigModel = ScholarityConfigModel ;
    this.paymentSharedSubjectModel = PaymentSharedSubjectModel ;
    this.quizModel = QuizModel ;
    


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
}

  
    
    
  



export default QuizService;
