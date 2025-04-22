import { Document, Types } from "mongoose";
import { ISessionLycee } from "./session.interface";
import { SalleDoccument } from "../../square/models/salle.model";
import { SalleLycee } from "./timetable.interface";



export interface IAttendanceInstructorLycee extends Document {
  mainPlaning: Types.ObjectId;
  session: ISessionLycee;
  bloc: BlocLycee;
  salle: SalleLycee;
  status: [{
    _id:Types.ObjectId
  presence: 'Present' | 'Absent' | 'Absent Justifié' | 'Neutre';
  exactTime: string;
  validate: 'Valide' | 'Non valide' | '';
}];
}


interface BlocLycee extends Document {
  name : String
}