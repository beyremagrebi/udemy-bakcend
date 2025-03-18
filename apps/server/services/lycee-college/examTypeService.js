const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");

class ExamTypeService {
    constructor(examTypeModel, scholariteConfigModel, scholariteType) {
        this.examTypeModel = examTypeModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
    }

    async createExamType(req, res) {
        const examTypes = req.body;
        try {
            const user = req.user;
            let scholarityConfigId;
            if (user) {
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
                if (!Array.isArray(examTypes) || examTypes.length === 0) {
                    return res.status(400).json({ message: 'Veuillez inserer au moins un type dexaman' });
                }
                const existingExamTypesNames = new Set(
                    (await this.examTypeModel.find({ scholarityConfigId })).map((exam) => exam.name.toUpperCase())
                );
                const otherExamTypesNames = (await this.examTypeModel.find({ scholarityConfigId })).map((exam) => exam.name);
                const examTypesToInsert = [];
                for (const examType of examTypes) {
                    const isDublicated = comparerSansEspacesEtCases(examType.name, otherExamTypesNames);
                    if (isDublicated) return res.status(400).json({ message: `Le nom du type "${examType.name}" existe dejà, merci de saisir un autre nom !` });
                    const newExamType = new this.examTypeModel({
                        name: examType.name,
                        scholarityConfigId,
                    });
                    examTypesToInsert.push(newExamType);
                    existingExamTypesNames.add(examType.name);
                }
                const savedExamTypes = await this.examTypeModel.insertMany(examTypesToInsert);
                const config = await this.scholariteConfigModel.findById(req.query.scholarityConfigId);
                config.examTypes.push(...savedExamTypes.map((ex) => ex._id));
                await config.save();
                return res.status(201).json({ message: "exam types ajoutés avec succès" })
            } else {
                return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
            }
        } catch (error) {
            console.log(error);
            res.status(500).json(error.message);
        }
    }
    async getOneExamType(req, res) {
        const { examTypeId } = req.params;
        try {
            const examType = await this.examTypeModel.findById(examTypeId);
            if (!examType) return res.status(404).json({ message: "Exam type not found" });
            res.status(200).json(examType);
        } catch (error) {
            console.log(error);

            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllExamType(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const examTypes = await this.examTypeModel.find({ scholarityConfigId }).populate('configFormules');
            // Return the domaines as a JSON response with a status code of 200
            res.status(200).json(examTypes);
        } catch (error) {
            console.log(error);
            // Return an error message as a JSON response with a status code of 500
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async updateExamType(req, res) {
        const { id } = req.params;
        try {
            if (req.body.name === "") {
                return res.status(400).json({ message: "Name is required" });
            }
            const examType = await this.examTypeModel.findById(id);
            if (!examType) return res.status(404).json({ message: "Exam type not found" });

            const config = await this.scholariteConfigModel.findById(examType.scholarityConfigId);
            if (!config) return res.status(404).json({ message: "ScholarityConfig not found" });
            const otherExamTypes = await this.examTypeModel.find({ scholarityConfigId: examType.scholarityConfigId });
            const isDublicateExamTypesNames = comparerSansEspacesEtCases(req.body.name, otherExamTypes.map((ex) => {
                if (ex._id.toString() !== id) {
                    return ex.name
                }
            }));
            if (isDublicateExamTypesNames) return res.status(400).json({ message: `Le nom du type "${req.body.name}" existe dejà, merci de saisir un autre nom !` });
            examType.name = req.body.name;
            await examType.save();
            return res.status(200).json(examType);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async deleteExamType(req, res) {
        // Extracting the domaineId from request parameters
        const { id } = req.params;

        try {      // Finding the domaine by its ID
            const examType = await this.examTypeModel.findById(id);

            // If domaine is not found, return a 404 response
            if (!examType) {
                return res.status(404).json({ message: "examType not found" });
            }

            // Deleting the domaine
            await examType.deleteOne();

            // Finding the associated UniversityScholarityConfig by its ID
            const config = await this.scholariteConfigModel.findById(examType.scholarityConfigId);

            // If config is not found, return a 404 response
            if (!config) {
                return res.status(404).json({ message: "ScholarityConfig not found" });
            }

            // Removing the domaine from the config's list of domaines
            config.examTypes.pull(examType._id);

            // Saving the updated config
            await config.save();

            // Returning a 200 success response
            res.status(200).json({ message: "Exam Type deleted successfully" });
        } catch (error) {
            // Logging the error
            console.log(error);

            // Returning a 500 internal server error response
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
}

module.exports = ExamTypeService;