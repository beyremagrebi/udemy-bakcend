import { Types } from "mongoose";
import { TimetableConfigGlolbal } from "../../types/timetableConfig";

import { DayEnum } from "./timetable.config.interface";
import { ISessionCollege } from "./session.interface";

export interface ITimetableCollege {
  _id?: Types.ObjectId;
  config: TimetableConfigGlolbal;
  class: IClasse;
  periode:Types.ObjectId;
  sessions: ISessionCollege ;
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
export interface SubjectTypeCollege extends Document {
  _id: Types.ObjectId;
  type?: string;
  numberOfSessions: number;
  totalNumberOfSessions: number;
  timePreference: 'morning' | 'afternoon' | null;
  hasPerFortnightSessions: boolean | null;
  hasSuccessiveSessions: boolean | null;
  bloc?: Types.ObjectId;
  salles?: ISalleCollege[];
  subject: Types.ObjectId;
  profs?: Types.ObjectId[];
}
export interface teaching extends Document {
  _id:Types.ObjectId;
  instructor: User ;
  subjectType: SubjectTypeCollege;
  createdAt: Date;
  updatedAt: Date;
}
 
export interface  User extends Document {
          lastName: any;
          firstName: any;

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
  originalTeachingId: any;
  day: DayEnum;
  class: IClasse;
  room: ISalleCollege;
  subject: SubjectCollege;
  subjectType: SubjectTypeCollege;
  instructor: any;
  startTime: any;
  endTime: any;
  timetable: Types.ObjectId | undefined;
  isPerFortnight: any;
  mainPlaning: Types.ObjectId | undefined;
  week: string;
  color: string;
}


  export interface ISalleCollege extends Document {
      _id :Types.ObjectId;
      name: string;
      code: string;
      capacity?: number;
      typeSalle?: Types.ObjectId;
      bloc?: Types.ObjectId;
      scholarityConfigId?: Types.ObjectId;
    }


    export interface SubjectCollege extends Document {
        name: string;
        code: string;
        coefficient: number;
        categorie: "Matiere" | "Optional";
        icon?: number; // Material icon / Example: 0xe55a
        color?: string; // HTML Color code / Example: AABBCC
        scholarityConfigId?: Types.ObjectId;
        types: SubjectTypeCollege[];
        formule?: Types.ObjectId;
        instructor?: Types.ObjectId;
        level?: Types.ObjectId;
        parcour?: Types.ObjectId;
        sections: Types.ObjectId | Types.ObjectId[];
      }
    
