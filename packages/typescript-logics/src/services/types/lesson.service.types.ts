import ILessonLycee from "../../lycee/models/lesson.model";
import ILessonCollege from "../../college/models/lesson.model";
import { CollegeConfig, LyceeConfig } from "square/global/models/ScholarityConfig";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export type LessonModelType<T extends string> = T extends "lycee" ? typeof ILessonLycee : typeof ILessonCollege;
export type ScholarityConfigModelType<T extends string> = T extends "lycee" ? LyceeConfig : CollegeConfig;
