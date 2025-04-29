import { CollegeConfig, LyceeConfig } from 'square/global/models/ScholarityConfig';
import { ILessonCollege } from '../../college/models/lesson.model';
import { ILessonLycee } from '../../lycee/models/lesson.model';

export type LessonModelType<T extends string> = T extends 'lycee'
  ? ILessonLycee
  : ILessonCollege;
export type ScholarityConfigModelType<T extends string> = T extends 'lycee'
  ? LyceeConfig
  : CollegeConfig;
