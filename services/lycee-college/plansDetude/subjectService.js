const { comparerSansEspacesEtCases } = require("../../../utils/nameCheck");

class SubjectService {
    constructor(subjectModel, subjectTypeModel, scholariteConfigModel, scholariteType, teachingModel) {
        this.subjectModel = subjectModel;
        this.subjectTypeModel = subjectTypeModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
        this.teachingModel = teachingModel;
    }

    async addSubject(req, res) {
        const { name, code, coefficient, categorie, types, formule, parcour, section } = req.body;
        try {
            let scholarityConfigId;
            if (!req.query.scholarityConfigId) return res.status(400).json({ message: 'scholarityConfigId is required' });
            scholarityConfigId = req.query.scholarityConfigId;
            const otherSubjectsCode = (await this.subjectModel.find({ scholarityConfigId })).map((sub) => sub.code);
            const subjectsToInsert = [];
            const isDublicated = comparerSansEspacesEtCases(code, otherSubjectsCode);
            if (isDublicated) return res.status(400).json({ message: `Le code "${code}" existe dejà, merci de saisir un autre code !` });
            const newSubject = new this.subjectModel({
                name,
                code,
                coefficient,
                categorie,
                formule,
                parcour,
                sections: section,
                scholarityConfigId
            });
            for (const subjectType of types) {
                const newSubjectType = new this.subjectTypeModel({
                    type: subjectType.type,
                    numberOfSessions: subjectType.numberOfSessions,
                    totalNumberOfSessions: subjectType.totalNumberOfSessions,
                    timePreference: subjectType.timePreference,
                    hasPerFortnightSessions: subjectType.hasPerFortnightSessions,
                    hasSuccessiveSessions: subjectType.hasSuccessiveSessions,
                    bloc: subjectType.bloc,
                    salles: subjectType.salles,
                    profs: subjectType.profs,
                    subject: newSubject._id,
                });
                newSubject.types.push(newSubjectType._id);
                await newSubjectType.save();
            }
            subjectsToInsert.push(newSubject);
            const config = await this.scholariteConfigModel.findById(scholarityConfigId);
            if (!config) return res.status(404).json({ message: "Scholarity config not found" });
            const savedSubjects = await this.subjectModel.insertMany(subjectsToInsert);
            config.subjects.push(...savedSubjects.map((sub) => sub._id));
            await config.save();
            res.status(200).json({ message: 'Subject added successfully', subjects: savedSubjects });
        } catch (error) {
            console.log(error);
            if (error._message === "SubjectLycee validation failed") {
                return res.status(400).json({ message: error.message });
            }
            res.status(500).json({ message: error.message || 'Internal server error' });
        }
    }
    async getOneSubject(req, res) {
        const { id } = req.params;
        try {
            const subject = await this.subjectModel.findById(id).populate({
                path: "types",
                populate: [{ path: "salles" }, { path: "profs" }, { path: "subject" }]
            });
            if (!subject) return res.status(404).json({ message: "Subject not found" });
            res.status(200).json(subject);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllSubjects(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const subjects = await this.subjectModel.find({ scholarityConfigId }).populate({
                path: "types",
                populate: [{ path: "salles" }, { path: "profs" }, { path: "subject" }]
            });
            res.status(200).json(subjects);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllSubjectsPagination(req, res) {
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination; // Destructure page and limit from req.pagination
        try {

            const subjects = await this.subjectModel.find({ scholarityConfigId })
                .populate({
                    path: "types",
                    populate: [{ path: "salles" }, { path: "profs" }, { path: "subject" }]
                })
                .skip((page - 1) * limit)
                .limit(limit);
            const totalSubjects = await this.subjectModel.countDocuments({ scholarityConfigId });
            res.status(200).json({
                data: subjects,
                totalPages: Math.ceil(totalSubjects / limit),
                currentPage: page,
            });
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }

    async updateSubject(req, res) {
        const { id } = req.params;
        try {
            const subject = await this.subjectModel.findById(id);
            if (!subject) {
                return res.status(404).json({ message: "Subject not found" });
            }
            const checkNameAndCode = await this.#checkSubjectNameAndCode(req.body.name, req.body.code, subject.scholarityConfigId, id);
            if (!checkNameAndCode.success) return res.status(400).json({ message: checkNameAndCode.message });
            subject.name = req.body.name;
            subject.code = req.body.code;
            if (req.body.icon) subject.icon = req.body.icon;
            if (req.body.color) subject.color = req.body.color;
            if (req.body.formule && req.body.formule !== subject.formule.toString()) {
                subject.formule = req.body.formule;
            }
            if (req.body.coefficient !== undefined && req.body.coefficient !== subject.coefficient)
                subject.coefficient = req.body.coefficient;
            const existingSubjectTypes = await this.subjectTypeModel.find({ _id: { $in: subject.types } });
            const requestSubjectTypeIds = req.body.types ? req.body.types.map(type => type._id) : [];
            const checkSubjectType = await this.#checkSubjectType(existingSubjectTypes, requestSubjectTypeIds, subject);
            if (!checkSubjectType.success) return res.status(400).json({ message: checkSubjectType.message });
            if (req.body.types && req.body.types.length > 0) {
                const updateSubjectType = await this.#updateSubjectTypes(subject, req.body.types);
                if (!updateSubjectType.success) return res.status(400).json({ message: updateSubjectType.message });
            }
            if (req.body.parcour && req.body.parcour !== subject.parcour.toString()) subject.parcour = req.body.parcour;
            if (req.body.categorie && req.body.categorie !== subject.categorie.toString()) {
                subject.categorie = req.body.categorie;
                if (req.body.categorie === "Matiere") subject.sections = null;
                if (req.body.categorie === "Optional") subject.sections = [];
                await subject.save();
            }
            if (req.body.sections && req.body.sections.length > 0) {
                subject.sections = req.body.sections;
            }
            await subject.save();
            res.status(200).json(subject);
        } catch (error) {
            console.log(error);
            if (error._message === "SubjectLycee validation failed") {
                return res.status(400).json({ message: error.message });
            }
            res.status(500).json({ message: error.message || 'Internal server error' });
        }
    }
    async #checkSubjectNameAndCode(name, code, scholarityConfigId, id) {
        if (!name || name === "") return { success: false, message: "Name is required" };
        if (!code || code === "") return { success: false, message: "Code is required" };
        const allSubjects = await this.subjectModel.find({ scholarityConfigId });
        const isDublicated = comparerSansEspacesEtCases(code, allSubjects.filter(sub => sub._id.toString() !== id).map(sub => sub.code));
        if (isDublicated) return { success: false, message: `Le code "${code}" existe deja, merci de saisir un autre code !` };
        return { success: true };
    }

    async #checkSubjectType(existingSubjectTypes, requestSubjectTypeIds, subject) {
        try {
            for (const existingSubjectType of existingSubjectTypes) {
                const isExistingSubjectTypeInRequestBody = requestSubjectTypeIds.includes(existingSubjectType._id.toString());
                if (!isExistingSubjectTypeInRequestBody) {
                    subject.types.pull(existingSubjectType._id);
                    await this.subjectTypeModel.deleteOne({ _id: existingSubjectType._id });
                    await this.teachingModel.deleteMany({ subjectType: existingSubjectType._id });
                }
            }
            return { success: true };
        } catch (error) {
            console.log(error);
            return { success: false, message: 'Problem on methode checkSubjectType' };
        }
    }
    async #updateSubjectTypes(subject, types) {
        try {
            for (const subjectType of types) {
                if (subjectType._id) {
                    const exitstingSubjectType = await this.subjectTypeModel.findById(subjectType._id);
                    if (!exitstingSubjectType) return { success: false, message: "SubjectType not found" };
                    exitstingSubjectType.type = subjectType.type;
                    exitstingSubjectType.numberOfSessions = subjectType.numberOfSessions;
                    exitstingSubjectType.totalNumberOfSessions = subjectType.totalNumberOfSessions;
                    exitstingSubjectType.timePreference = subjectType.timePreference;
                    exitstingSubjectType.hasPerFortnightSessions = subjectType.hasPerFortnightSessions;
                    exitstingSubjectType.hasSuccessiveSessions = subjectType.hasSuccessiveSessions;
                    exitstingSubjectType.bloc = subjectType.bloc;
                    exitstingSubjectType.salles = subjectType.salles;
                    exitstingSubjectType.profs = subjectType.profs;
                    await exitstingSubjectType.save();
                } else {
                    const newSubjectType = new this.subjectTypeModel({
                        type: subjectType.type,
                        numberOfSessions: subjectType.numberOfSessions,
                        totalNumberOfSessions: subjectType.totalNumberOfSessions,
                        timePreference: subjectType.timePreference,
                        hasPerFortnightSessions: subjectType.hasPerFortnightSessions,
                        hasSuccessiveSessions: subjectType.hasSuccessiveSessions,
                        bloc: subjectType.bloc,
                        salles: subjectType.salles,
                        profs: subjectType.profs,
                        subject: subject._id
                    });
                    subject.types.push(newSubjectType._id);
                    await newSubjectType.save();
                }
            }
            return { success: true };
        } catch (error) {
            console.log(error);
            return { success: false, message: 'Problem on methode updateSubjectTypes' };
        }
    }

    async deleteSubject(req, res) {
        try {
            const { id } = req.params;
            const subject = await this.subjectModel.findById(id);
            if (!subject) return res.status(404).json({ message: 'Subject not found' });
            const subjectTypes = await this.subjectTypeModel.find({ _id: { $in: subject.types } });
            for (const subjectType of subjectTypes) {
                await this.teachingModel.deleteMany({ subjectType: subjectType._id });
                await this.subjectTypeModel.deleteOne({ _id: subjectType._id });
            }
            await subject.deleteOne();
            const config = await this.scholariteConfigModel.findById(subject.scholarityConfigId);
            config.subjects.pull(subject._id);
            await config.save();
            res.status(200).json({ message: 'Subject deleted successfully' });
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
}

module.exports = SubjectService;