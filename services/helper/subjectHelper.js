const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");

class SubjectHelper {
    constructor(subjectModel, subjectTypeModel, scholariteConfigModel) {
        this.subjectModel = subjectModel;
        this.subjectTypeModel = subjectTypeModel;
        this.scholariteConfigModel = scholariteConfigModel;
    }

    async validateScholarityConfigId(scholarityConfigId) {
        if (!scholarityConfigId) {
            throw new Error('scholarityConfigId is required');
        }
        return scholarityConfigId;
    }

    async checkDuplicateCode(code, scholarityConfigId) {
        const otherSubjectsCode = (await this.subjectModel.find({ scholarityConfigId })).map(sub => sub.code);
        if (comparerSansEspacesEtCases(code, otherSubjectsCode)) {
            throw new Error(`Le code "${code}" existe dejà, merci de saisir un autre code !`);
        }
    }

    createNewSubject(data, scholarityConfigId, scholariteType) {
        const { name, code, coefficient, categorie, formule, parcour, section, level } = data;
        return new this.subjectModel(
            scholariteType === "lycee"
                ? { name, code, coefficient, categorie, formule, parcour, sections: section, scholarityConfigId, level }
                : { name, code, coefficient, categorie, formule, scholarityConfigId, level }
        );
    }

    async createSubjectTypes(types, subjectId) {
        const subjectTypes = types.map(type => new this.subjectTypeModel({
            type: type.type,
            numberOfSessions: type.numberOfSessions,
            totalNumberOfSessions: type.totalNumberOfSessions,
            timePreference: type.timePreference,
            hasPerFortnightSessions: type.hasPerFortnightSessions,
            hasSuccessiveSessions: type.hasSuccessiveSessions,
            bloc: type.bloc,
            salles: type.salles,
            profs: type.profs,
            subject: subjectId,
        }));

        await this.subjectTypeModel.insertMany(subjectTypes);
        return subjectTypes.map(st => st._id);
    }

    async updateScholarityConfig(scholarityConfigId, subjects) {
        const config = await this.scholariteConfigModel.findById(scholarityConfigId);
        if (!config) {
            throw new Error("Scholarity config not found");
        }
        config.subjects.push(...subjects.map(sub => sub._id));
        await config.save();
    }
}

module.exports = SubjectHelper;