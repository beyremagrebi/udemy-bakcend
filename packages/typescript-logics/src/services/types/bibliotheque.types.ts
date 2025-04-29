import { IPaymentSharedSubjectCollege } from "../../college/types/paymentSharedSubject.interface";
import { IQuizCollege } from "../../college/types/quiz.interface";
import { IQuizResultCollege } from "../../college/types/result.interface";
import { ISharedSubjectCollege } from "../../college/types/sharedSubject.interface";
import { IPaymentSharedSubjectLycee } from "../../lycee/types/paymentSharedSubject.interface";
import { IQuizLycee } from "../../lycee/types/quiz.interface";
import { IQuizResultLycee } from "../../lycee/types/result.interface";
import { ISharedSubjectLycee } from "../../lycee/types/sharedSubject.interface";


export type SharedSubjectModelTypee<T extends string> = T extends "lycee" ? ISharedSubjectLycee : ISharedSubjectCollege;
export type PaymentSharedSubjectModelTypee<T extends string> = T extends "lycee" ? IPaymentSharedSubjectLycee : IPaymentSharedSubjectCollege;
export type QuizModelTypee<T extends string> = T extends "lycee" ? IQuizLycee : IQuizCollege
export type ResultQuizModelTypee<T extends string> = T extends "lycee"? IQuizResultLycee : IQuizResultCollege;