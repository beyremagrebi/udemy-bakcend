import { Document, Types } from 'mongoose';

export interface IAttendanceStudent {
  student: Types.ObjectId;
  presence: 'present' | 'absent';
  elimination: boolean;
}

export interface IAttendanceForm<T extends string = string> extends Document {
  instructor: Types.ObjectId;
  classeId: Types.ObjectId;
  subjectId: Types.ObjectId;
  sessionDate: string;
  startDate: string;
  endDate: string;
  students: IAttendanceStudent[];
  scholarityConfigId?: Types.ObjectId;
}
