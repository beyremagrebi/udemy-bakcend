declare module 'square/College/models/PlanDetude/Teaching' {
    import { Document, Schema, Model, Types } from 'mongoose';

    // Base Teaching schema interface
    interface TeachingCollege extends Document {
        instructor: Types.ObjectId;
        subjectType: Types.ObjectId;
        createdAt: Date;
        updatedAt: Date;
    }

    // Teaching schema
    const TeachingCollegeSchema: Schema<TeachingCollege>;

    // Teaching model
    const TeachingCollegeModel: Model<TeachingCollege>;

    export { TeachingCollege, TeachingCollegeSchema, TeachingCollegeModel };

}

declare module 'square/Lycee/models/PlanDetude/Teaching' {
    import { Document, Schema, Model, Types } from 'mongoose';

    // Base Teaching schema interface
    interface TeachingLycee extends Document {
        instructor: Types.ObjectId;
        subjectType: Types.ObjectId;
        createdAt: Date;
        updatedAt: Date;
    }

    // Teaching schema
    const TeachingLyceeSchema: Schema<TeachingLycee>;

    // Teaching model
    const TeachingLyceeModel: Model<TeachingLycee> = mongoose.model('TeachingLycee', TeachingLyceeSchema);

    export { TeachingLycee, TeachingLyceeSchema, TeachingLyceeModel };

}

declare module 'square/global/models/User' {
    import { Document, Schema, Model, Types } from 'mongoose';
    interface IUser extends Document {
        _id: Types.ObjectId;
        classes: Types.ObjectId[];
        facility: Types.ObjectId;
        role: string;
        firstName: string;
        lastName: string;
        imageUrl?: string;
        fcmToken?: string;
        responsableFor?: Types.ObjectId[];
        presence?: "present" | "absent";
    }
    const UserSchema: Schema<IUser>;
    const UserModel: Model<IUser> = mongoose.model('User', UserSchema);
    export { IUser, UserSchema, UserModel };
}
