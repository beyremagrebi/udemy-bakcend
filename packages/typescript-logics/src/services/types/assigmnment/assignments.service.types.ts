import AssignmentLycee from "../../../lycee/models/assignments/assignment";
import AssignmentCollege from "../../../college/models/assignments/assignment";
import { CollegeConfig, LyceeConfig } from "square/global/models/ScholarityConfig";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export type AssignmentModelType<T extends string> = T extends "lycee" ? typeof AssignmentLycee : typeof AssignmentCollege;
export type ScholarityConfigModelType<T extends string> = T extends "lycee" ? LyceeConfig : CollegeConfig;
