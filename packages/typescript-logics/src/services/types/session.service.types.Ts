import { Document, Types } from "mongoose";
import { Session } from "../../lycee/types/session.interface";
import { Timetable } from "../../lycee/types/timetable.interface";

// This utility type maps "lycee" or "college" string literals to their respective interfaces

export type ISessionModelType<T extends string> = T extends "lycee" ?  Session: Session;
export type TimetableModelType<T extends string> = T extends "lycee" ? Timetable : Timetable ;
