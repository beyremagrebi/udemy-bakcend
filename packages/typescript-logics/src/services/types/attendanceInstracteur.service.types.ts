import { Document, Types } from "mongoose";
import { IAttendanceInstructorLycee } from "../../lycee/types/attendanceInstracteur.interface";


export type IAttendanceInstructorModelType<T extends string> = T extends "lycee" ? IAttendanceInstructorLycee : never;