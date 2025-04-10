import { Document, Types } from "mongoose";
import { ITimetableConfigCollege } from "../../college/types/timetable.config.interface";
import { ITimetableConfigLycee } from "../../lycee/types/timetable.config.interface";

// This utility type maps "lycee" or "college" string literals to their respective interfaces
export type ITimetableConfigModelType<T extends string> = 
  T extends "lycee" ? ITimetableConfigLycee : 
  T extends "college" ? ITimetableConfigCollege : 
  never;
