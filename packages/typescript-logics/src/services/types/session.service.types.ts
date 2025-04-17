import { Document, Types } from "mongoose";
import { Session } from "../../lycee/types/session.interface";
import { Timetable } from "../../lycee/types/timetable.interface";
import { IMainPlanningLycee } from "../../lycee/types/mainplanning.interface";
import { IMainPlanningCollege } from "../../college/types/mainplanning.interface";

// This utility type maps "lycee" or "college" string literals to their respective interfaces

export type ISessionModelType<T extends string> = T extends "lycee" ?  Session: Session;
export type TimetableModelType<T extends string> = T extends "lycee" ? Timetable : Timetable ;
export type IMainPlanningModelType<T extends string> = T extends "lycee" ? IMainPlanningLycee : IMainPlanningCollege ;
