import { CollegeConfig, LyceeConfig } from 'square/global/models/ScholarityConfig';
import AssignmentResultCollege from '../../../college/models/assignments/assignment_result';
import AssignmentResultLycee from '../../../lycee/models/assignments/assignment_result';
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export type AssignmentResultModelType<T extends string> = T extends 'lycee'
  ? typeof AssignmentResultLycee
  : typeof AssignmentResultCollege;
export type ScholarityConfigModelType<T extends string> = T extends 'lycee'
  ? LyceeConfig
  : CollegeConfig;
