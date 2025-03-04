class FormuleService {
    constructor(formuleModel, scholariteConfigModel, examTypeModel, scholariteType) {
        this.formuleModel = formuleModel;
        this.examTypeModel = examTypeModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
    }

    async createFormule(req, res) {
        try {
            const user = req.user;
            let scholarityConfigId;
            if (user) {
                if (!req.query.scholarityConfigId) {
                    return res.status(400).json({ message: 'scholarityConfigId is required' });
                }
                scholarityConfigId = req.query.scholarityConfigId;
                const newFormule = new this.formuleModel({
                    ...req.body,
                    scholarityConfigId
                });
                const savedFormule = await newFormule.save();
                if (savedFormule.formules.length > 0) {
                    savedFormule.formules.map(async (formul) => {
                        const examType = await this.examTypeModel.findById(formul.examType);
                        if (!examType) return res.status(404).json({ message: "Exam type not found" });
                        examType.configFormules.push(savedFormule._id);
                        await examType.save();
                    })
                }
                const config = await this.scholariteConfigModel.findById(scholarityConfigId);
                config.formules.push(savedFormule._id);
                await config.save();
                return res.status(201).json({ message: "Formules ajoutees avec succes" })
            } else {
                return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
            }
        } catch (error) {
            res.status(500).json({ message: "Internal server error", error: error.message });
        }
    }
    async getAllFormules(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const formules = await this.formuleModel.find({ scholarityConfigId });
            res.status(200).json(formules);
        } catch (error) {
            console.log(error);
            res.status(500).json({ messsage: "Internal Server Error" });
        }
    }
    async getOneFormule(req, res) {
        const { formuleId } = req.params;
        try {
            const formule = await this.formuleModel.findById(formuleId);
            if (!formule) return res.status(404).json({ message: "Formule not found" });
            res.status(200).json(formule)
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }

    async updateFormule(req, res) {
        const { id } = req.params;
        try {
            const formule = await this.formuleModel.findById(id);
            if (!formule) return res.status(404).json({ message: "Formule not found" });
            await formule.updateOne({ $set: req.body }, { new: true });
            res.status(200).json(formule);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async deleteFormule(req, res) {
        const { id } = req.params;
        try {
            const formule = await this.formuleModel.findById(id);
            if (!formule) return res.status(404).json({ message: "formule not found" });
            await formule.deleteOne();
            const config = await this.scholariteConfigModel.findById(formule.scholarityConfigId);
            if (!config) return res.status(404).json({ message: "Scholarite config not found" });
            config.formules.pull(formule._id);
            await config.save();
            res.status(200).json({ message: "Formule is deleted successfully" });
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
}

module.exports = FormuleService;