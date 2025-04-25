import { Document, Types } from 'mongoose';
import { ISessionCollege } from './session.interface';
import { ISalleCollege } from './timetable.interface';

export interface IAttendanceInstructorCollege extends Document {
  mainPlaning: Types.ObjectId;
  session: ISessionCollege;
  bloc: BlocCollege;
  salle: ISalleCollege;
  status: [
    {
      _id: any;
      presence: 'Present' | 'Absent' | 'Absent Justifié' | 'Neutre';
      exactTime: string;
      validate: 'Valide' | 'Non valide' | '';
    },
  ];
}

interface BlocCollege extends Document {
  name: String;
}
