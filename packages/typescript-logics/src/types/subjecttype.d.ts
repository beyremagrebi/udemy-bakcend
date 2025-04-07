declare module 'square/College/models/PlanDetude/parametre/subjecttype' {
    import { Document, Schema, Model, Types } from 'mongoose';

    // Base Teaching schema interface
    interface SubjectTypeLycee extends Document {
        instructor: Types.ObjectId;
        subjectType: Types.ObjectId;
        createdAt: Date;
        updatedAt: Date;
    }

    // Teaching schema
    const SubjectTypeLyceeSchema: Schema<SubjectTypeLycee>;

    // Teaching model
    const SubjectTypeLyceeModel: Model<SubjectTypeLycee>;

    export { SubjectTypeLycee, SubjectTypeLyceeSchema, SubjectTypeLyceeModel };

}