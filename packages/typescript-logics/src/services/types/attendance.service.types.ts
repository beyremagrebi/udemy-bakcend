
import { CollegeConfig, LyceeConfig } from "square/global/models/ScholarityConfig";
import AttendanceLycee from "../../lycee/models/attendance.model";
import AttendanceCollege from "../../college/models/attendance.model";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export type Attendance<T extends string> = T extends "lycee" ? typeof AttendanceLycee : typeof AttendanceCollege;
export type ScholarityConfigModelType<T extends string> = T extends "lycee" ? LyceeConfig : CollegeConfig;
