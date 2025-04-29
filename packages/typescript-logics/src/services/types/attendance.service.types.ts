import { CollegeConfig, LyceeConfig } from 'square/global/models/ScholarityConfig';
import AttendanceCollege from '../../college/models/attendance.model';
import AttendanceLycee from '../../lycee/models/attendance.model';

export type Attendance<T extends string> = T extends 'lycee'
  ? typeof AttendanceLycee
  : typeof AttendanceCollege;

export type ScholarityConfigModelType<T extends string> = T extends 'lycee'
  ? LyceeConfig
  : CollegeConfig;
