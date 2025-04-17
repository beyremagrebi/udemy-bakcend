import AssignmentResultLycee from "../../../lycee/models/assignments/assignment_result";
import AssignmentResultCollege from "../../../college/models/assignments/assignment_result";
import { CollegeConfig, LyceeConfig } from "square/global/models/ScholarityConfig";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export type AssignmentResultModelType<T extends string> = T extends "lycee" ? typeof AssignmentResultLycee : typeof AssignmentResultCollege;
export type ScholarityConfigModelType<T extends string> = T extends "lycee" ? LyceeConfig : CollegeConfig;
