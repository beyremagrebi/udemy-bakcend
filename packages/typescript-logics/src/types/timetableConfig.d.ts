// src/types/timetable.config.dto.ts

import { Types } from 'mongoose';
import { DayEnum } from './timetable.config.interface';

export interface TimeSlot {
  startTime: string;
  endTime: string;
}

export interface WorkingDay {
  day: DayEnum;
  morning?: boolean;
  afternoon?: boolean;
}

export interface Pause {
  start: string;
  end: string;
}

export interface TimetableConfigGlolbal {
  name: string;
  isNightClasses: boolean;
  morning: TimeSlot;
  afternoon?: TimeSlot;
  workingDays: WorkingDay[];
  pauseList?: Pause[];
  sessionDurationInMin: number;
  ScholarityConfigId: Types.ObjectId | string;
  MainPlanning?: Types.ObjectId[] | string[];
}
