import { Types } from "mongoose";
import { TimetableConfigGlolbal } from "../../types/timetableConfig";

import { DayEnum } from "./timetable.config.interface";
import { ISalleLycee } from "square/lycee/models/PlanDetude/parametre/Salle";
import { ISessionLycee } from "./session.interface";
import { SubjectCollege } from "square/College/models/PlanDetude/Subject";
import { ISalleCollege } from "square/College/models/PlanDetude/parametre/Salle";

export interface ITimetableLycee {
  _id?: Types.ObjectId;
  config: TimetableConfigGlolbal;
  class: IClasse;
  periode:Types.ObjectId;
  sessions: ISessionLycee ;
  ScholarityConfigId: Types.ObjectId;
  DateDebut: Date;
  DateFin: Date;
  mainPlaning: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}


export interface Iperiode {
      id: Types.ObjectId;
     name: { type: String },
     startDate: { type: String },
     endDate: { type: String },
     scholarityConfigId: Types.ObjectId,
     classes: Types.ObjectId[],

}

export interface IClasse extends Document {
    id: Types.ObjectId;
    name: string;
    parcour: Types.ObjectId;
    abilityMaximum: number;
    periode: Iperiode;
    level: Types.ObjectId;
    section: Types.ObjectId;
    students: Types.ObjectId[];
    scholarityConfigId: Types.ObjectId;
    teachings: teaching[];
    instructors: Types.ObjectId[];
    groupNumber: number;
    avaibility: Types.ObjectId[];
}
export interface SubjectTypeLycee extends Document {
  _id: Types.ObjectId;
  type?: string;
  numberOfSessions: number;
  totalNumberOfSessions: number;
  timePreference: 'morning' | 'afternoon' | null;
  hasPerFortnightSessions: boolean | null;
  hasSuccessiveSessions: boolean | null;
  bloc?: Types.ObjectId;
  salles?: SalleLycee[];
  subject: Types.ObjectId;
  profs?: Types.ObjectId[];
}
export interface teaching extends Document {
  _id:Types.ObjectId;
  instructor: User ;
  subjectType: SubjectTypeLycee;
  createdAt: Date;
  updatedAt: Date;
}
 
export interface  User extends Document {
          lastName: any;
          firstName(firstName: any): unknown;

          _id: Types.ObjectId;
          classes: Types.ObjectId[];
          planning : planning
      }

      export interface planning extends Document {
        workingDays : WorkingDay
      }


 export interface WorkingDay {
  day: DayEnum;
  morning?: boolean;
  afternoon?: boolean;
}


export interface MinimalSession {
  day: DayEnum;
  class: IClasse;
  room: ISalleCollege;
  subject: SubjectCollege;
  subjectType: SubjectCollege;
  instructor: any;
  startTime: any;
  endTime: any;
  timetable: Types.ObjectId | undefined;
  isPerFortnight: any;
  mainPlaning: Types.ObjectId | undefined;
  week: string;
  color: string;
}


  export interface SalleLycee extends Document {
    id :Types.ObjectId;
      name: string;
      code: string;
      capacity?: number;
      typeSalle?: Types.ObjectId;
      bloc?: Types.ObjectId;
      scholarityConfigId?: Types.ObjectId;
    }

