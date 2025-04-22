import { Document, Types } from "mongoose";
import { ISessionLycee } from "../../lycee/types/session.interface";
import { ITimetableLycee } from "../../lycee/types/timetable.interface";
import { IMainPlanningLycee } from "../../lycee/types/mainplanning.interface";
import { IMainPlanningCollege } from "../../college/types/mainplanning.interface";
import { ISessionCollege } from "../../college/types/session.interface";
import { ITimetableCollege } from "../../college/types/timetable.interface";
import { IreviouCollege } from "../../college/types/Ireviou.interface";
import { IreviouLycee } from "../../lycee/types/reviou.interface";
import { IAttendanceInstructorLycee } from "../../lycee/types/attendanceInstructor.interface";
import { IAttendanceInstructorCollege } from "../../college/types/attendanceInstructor.interface";

// This utility type maps "lycee" or "college" string literals to their respective interfaces

export type ISessionModelType<T extends string> = T extends "lycee" ?  ISessionLycee: ISessionCollege;
export type TimetableModelType<T extends string> = T extends "lycee" ? ITimetableLycee : ITimetableCollege ;
export type IMainPlanningModelType<T extends string> = T extends "lycee" ? IMainPlanningLycee : IMainPlanningCollege ;
export type IreviouModelType<T extends string> = T extends "lycee" ? IreviouLycee : IreviouCollege ; 
export type IAttendanceModelType<T extends string> = T extends "lycee" ? IAttendanceInstructorLycee : IAttendanceInstructorCollege ; 
