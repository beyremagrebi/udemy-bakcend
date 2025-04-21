import { Schema, model, Types, Document } from "mongoose";


interface IAttendanceStatusLycee  {
    presence: 'Present' | 'Absent' | 'Absent Justifié' | 'Neutre';
    exactTime: string;
    validate: 'Valide' | 'Non valide' | '';
  }

export  interface IAttendanceInstructorLycee extends Document {
  mainPlaning: Types.ObjectId;
  session: Types.ObjectId;
  bloc: Types.ObjectId;
  salle: Types.ObjectId;
  status: IAttendanceStatusLycee[];
  createdAt?: Date;
  updatedAt?: Date;
}
