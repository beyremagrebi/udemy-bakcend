import { CollegeConfig, LyceeConfig } from 'square/global/models/ScholarityConfig';
import AssignmentCollege from '../../../college/models/assignments/assignment';
import AssignmentLycee from '../../../lycee/models/assignments/assignment';
/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
export type AssignmentModelType<T extends string> = T extends 'lycee'
  ? typeof AssignmentLycee
  : typeof AssignmentCollege;
export type ScholarityConfigModelType<T extends string> = T extends 'lycee'
  ? LyceeConfig
  : CollegeConfig;
