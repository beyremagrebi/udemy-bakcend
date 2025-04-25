
declare module 'square/global/models/ScholarityConfig' {
    import { Document, Schema, Model, Types } from 'mongoose';

    // Base ScholarityConfig schema interface
    interface ScholarityConfig extends Document {
        facilityId: Types.ObjectId;
        enterpriseId: Types.ObjectId;
        createdAt: Date;
        updatedAt: Date;
    }

    // Discriminators
    interface UniversityScholarityConfig extends ScholarityConfig {
        domaines: Types.ObjectId[];
        departements: Types.ObjectId[];
        formations: Types.ObjectId[];
        filieres: Types.ObjectId[];
        niveaux: Types.ObjectId[];
        parcours: Types.ObjectId[];
        specialities: Types.ObjectId[];
        troncs: Types.ObjectId[];
        sousPeriodes: Types.ObjectId[];
        periodes: Types.ObjectId[];
        modules: Types.ObjectId[];
        subjects: Types.ObjectId[];
        classes: Types.ObjectId[];
        typeSalles: Types.ObjectId[];
        blocs: Types.ObjectId[];
        salles: Types.ObjectId[];
        attendances: Types.ObjectId[];
        projet: Types.ObjectId[];
        examTypes: Types.ObjectId[];
        formules: Types.ObjectId[];
        releverDeNotes: Types.ObjectId[];
        parametreDadmission: Types.ObjectId[];
        quizzes: Types.ObjectId[];
        results: Types.ObjectId[];
        sharedSubjects: Types.ObjectId[];
    }

    interface CenterFormationConfig extends ScholarityConfig {
        subjects: Types.ObjectId[];
        classes: Types.ObjectId[];
        attendances: Types.ObjectId[];
        quizzes: Types.ObjectId[];
        results: Types.ObjectId[];
        projet: Types.ObjectId[];
    }

    interface LyceeConfig extends ScholarityConfig {
        pointage: Types.ObjectId[];
        pointageConfig: Types.ObjectId[];
        projet: Types.ObjectId[];
        tache: Types.ObjectId[];
        blocs: Types.ObjectId[];
        examTypes: Types.ObjectId[];
        formules: Types.ObjectId[];
        periodes: Types.ObjectId[];
        salles: Types.ObjectId[];
        sousPeriodes: Types.ObjectId[];
        typeSalles: Types.ObjectId[];
        levels: Types.ObjectId[];
        parcours: Types.ObjectId[];
        sections: Types.ObjectId[];
        subjects: Types.ObjectId[];
        classes: Types.ObjectId[];
        timetableConfig : Types.ObjectId[] ;
        quizzes: Types.ObjectId[];
        sharedSubjects: Types.ObjectId[];
    }

    interface CollegeConfig extends ScholarityConfig {
        pointage: Types.ObjectId[];
        pointageConfig: Types.ObjectId[];
        blocs: Types.ObjectId[];
        examTypes: Types.ObjectId[];
        formules: Types.ObjectId[];
        periodes: Types.ObjectId[];
        salles: Types.ObjectId[];
        sousPeriodes: Types.ObjectId[];
        typeSalles: Types.ObjectId[];
        levels: Types.ObjectId[];
        projet: Types.ObjectId[];
        tache: Types.ObjectId[];
        subjects: Types.ObjectId[];
        classes: Types.ObjectId[];
        quizzes: Types.ObjectId[];
        sharedSubjects: Types.ObjectId[];


    }

    // Models
    const ScholarityConfig: Model<ScholarityConfig>;
    const UniversityScholarityConfig: Model<UniversityScholarityConfig>;
    const CenterFormationConfig: Model<CenterFormationConfig>;
    const LyceeConfig: Model<LyceeConfig>;
    const CollegeConfig: Model<CollegeConfig>;

    export {
        ScholarityConfig,
        UniversityScholarityConfig,
        CenterFormationConfig,
        LyceeConfig,
        CollegeConfig
    };
}
