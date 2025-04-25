import { TeachingCollege } from 'square/College/models/PlanDetude/Teaching';
import { CollegeConfig, LyceeConfig } from 'square/global/models/ScholarityConfig';
import { TeachingLycee } from 'square/Lycee/models/PlanDetude/Teaching';
import { IClasseCollege } from '../../college/models/classe.model';
import { IClasseLycee } from '../../lycee/models/classe.model';

export type ClasseModelType<T extends string> = T extends 'lycee'
  ? IClasseLycee
  : IClasseCollege;
export type TeachingModelType<T extends string> = T extends 'lycee'
  ? TeachingLycee
  : TeachingCollege;

export type ScholarityConfigModelType<T extends string> = T extends 'lycee'
  ? LyceeConfig
  : CollegeConfig;
