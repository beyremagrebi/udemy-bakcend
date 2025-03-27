import { ITimetableConfig } from "../../lycee/types/timetable.config.interface";




export type ITimetableConfigModelType<T extends string> = T extends "lycee" ? ITimetableConfig : never;
