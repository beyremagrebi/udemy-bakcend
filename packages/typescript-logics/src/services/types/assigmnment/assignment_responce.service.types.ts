import AssignmentResponseLycee from "../../../lycee/models/assignments/assignments_response";
import AssignmentResponseCollege from "../../../college/models/assignments/assignments_response";
import { CollegeConfig, LyceeConfig } from "square/global/models/ScholarityConfig";
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export type AssignmentResponceModelType<T extends string> = T extends "lycee" ? typeof AssignmentResponseLycee : typeof AssignmentResponseCollege;
export type ScholarityConfigModelType<T extends string> = T extends "lycee" ? LyceeConfig : CollegeConfig;
