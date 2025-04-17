
declare module 'square/Lycee/models/PlanDetude/Subject' {
  import { Document, Schema, Model, Types } from 'mongoose';

  interface SubjectLycee extends Document {
    _id: Types.ObjectId;
    name: string;
    code: string;
    coefficient: number;
    categorie: "Matiere" | "Optional";
    icon?: number; // Material icon / Example: 0xe55a
    color?: string; // HTML Color code / Example: AABBCC
    scholarityConfigId?: Types.ObjectId;
    types: Types.ObjectId[];
    formule?: Types.ObjectId;
    instructor?: Types.ObjectId;
    level?: Types.ObjectId;
    parcour?: Types.ObjectId;
    sections: Types.ObjectId | Types.ObjectId[];
  }

  const SubjectLyceeSchema: Schema<SubjectLycee>;

  const SubjectLyceeModel: Model<SubjectLycee> = mongoose.model('SubjectLycee', SubjectLyceeSchema, 'subjectLycees', { strict: false });

  export { SubjectLycee, SubjectLyceeSchema, SubjectLyceeModel };
}

/**
 * @author khouloud ben hlel
 * @param req
 * @param res
 * @returns
 */
declare module 'square/College/models/PlanDetude/Subject' {
  import { Document, Schema, Model, Types } from 'mongoose';

  interface SubjectCollege extends Document {
    name: string;
    code: string;
    coefficient: number;
    categorie: "Matiere" | "Optional";
    icon?: number; // Material icon / Example: 0xe55a
    color?: string; // HTML Color code / Example: AABBCC
    scholarityConfigId?: Types.ObjectId;
    types: Types.ObjectId[];
    formule?: Types.ObjectId;
    instructor?: Types.ObjectId;
    level?: Types.ObjectId;
    parcour?: Types.ObjectId;
    sections: Types.ObjectId | Types.ObjectId[];
  }

  const SubjectCollegeSchema: Schema<SubjectCollege>;

  const SubjectCollegeModel: Model<SubjectCollege> = mongoose.model('SubjectCollege', SubjectCollegeSchema, 'subjectColleges', { strict: false });

  export { SubjectCollege, SubjectCollegeSchema, SubjectCollegeModel };
}

import { ISalleLycee } from 'square/lycee/models/PlanDetude/parametre/Salle';

declare module 'square/lycee/models/PlanDetude/subject' {
    import { Document, Schema, Model, Types } from 'mongoose';

    // Base Teaching schema interface
    interface ISubjectLycee extends Document {
        type?: string;
        numberOfSessions: number;
        totalNumberOfSessions: number;
        timePreference: 'morning' | 'afternoon' | null;
        hasPerFortnightSessions: boolean | null;
        hasSuccessiveSessions: boolean | null;
        bloc?: Types.ObjectId;
        salles?: ISalleLycee[];
        subject: Types.ObjectId;
        profs?: Types.ObjectId[];
      }
    const SubjectLyceeSchema: Schema<ISubjectLycee>;


    const SubjectLyceeModel: Model<ISubjectLycee>;

    export { ISubjectLycee, SubjectLyceeSchema, SubjectLyceeModel };

}

