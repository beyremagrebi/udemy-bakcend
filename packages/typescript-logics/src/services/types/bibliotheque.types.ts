import { ISharedSubjectCollege } from "../../college/types/sharedSubject.interface";
import { IPaymentSharedSubjectLycee } from "../../lycee/types/paymentSharedSubject.interface";
import { ISharedSubjectLycee } from "../../lycee/types/sharedSubject.interface";


export type SharedSubjectModelTypee<T extends string> = T extends "lycee" ? ISharedSubjectLycee : ISharedSubjectCollege;
export type PaymentSharedSubjectModelTypee<T extends string> = T extends "lycee" ? IPaymentSharedSubjectLycee : ISharedSubjectCollege;
