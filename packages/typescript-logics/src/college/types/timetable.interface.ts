import { Types } from "mongoose";
import { TimetableConfigGlolbal } from "../../types/timetableConfig";

import { DayEnum } from "./timetable.config.interface";
import { ISalleLycee } from "square/lycee/models/PlanDetude/parametre/Salle";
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
  salles?: SalleCollege[];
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
  room: ISalleLycee;
  subject: any;
  subjectType: any;
  instructor: any;
  startTime: any;
  endTime: any;
  timetable: Types.ObjectId | undefined;
  isPerFortnight: any;
  mainPlaning: Types.ObjectId | undefined;
  week: string;
  color: string;
}


  export interface SalleCollege extends Document {
    id :Types.ObjectId;
      name: string;
      code: string;
      capacity?: number;
      typeSalle?: Types.ObjectId;
      bloc?: Types.ObjectId;
      scholarityConfigId?: Types.ObjectId;
    }

