// session.ts
import { Document, Types } from 'mongoose';
import { SubjectLycee } from 'square/Lycee/models/PlanDetude/Subject';
import { ISubjectType } from './subjectType.interface';
import { IClasse, User } from './timetable.interface';

export enum DayEnum {
  MONDAY = 'Lundi',
  TUESDAY = 'Mardi',
  WEDNESDAY = 'Mercredi',
  THURSDAY = 'Jeudi',
  FRIDAY = 'Vendredi',
  SATURDAY = 'Samedi',
  SUNDAY = 'Dimanche',
}

export interface ISessionLycee extends Document {
  _id?: Types.ObjectId;
  startTime: string;
  endTime: string;
  day?: DayEnum;
  isPerFortnight?: boolean;
  week?: 'A' | 'B' | null;
  color?: 'success' | 'info' | 'warning' | 'danger';
  timetable: Types.ObjectId;
  subject: SubjectLycee;
  subjectType: ISubjectType;
  instructor: User;
  room: Types.ObjectId;
  mainPlaning: Types.ObjectId;
  class: IClasse;
  duree?: string;
}
