import { Document, Types } from "mongoose";
import { ITimetableConfigCollege } from "../../college/types/timetable.config.interface";
import { ITimetableConfigLycee } from "../../lycee/types/timetable.config.interface";
import {Session} from "../../lycee/types/session.interface"
// This utility type maps "lycee" or "college" string literals to their respective interfaces
export type ISessionModelType<T extends string> = 
  T extends "lycee" ? Session : 
  T extends "college" ? ITimetableConfigCollege : 
  never;
