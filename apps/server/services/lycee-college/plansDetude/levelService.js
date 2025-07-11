const { comparerSansEspacesEtCases } = require("../../../utils/nameCheck");

class LevelService {
    constructor(levelModel, scholariteConfigModel, scholariteType) {
        this.levelModel = levelModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
    }
    async createLevel(req, res) {
        const levels = req.body;
        try {
            let scholarityConfigId;
            if (!req.query.scholarityConfigId) {
                return res.status(400).json({ message: 'scholarityConfigId is required' });
            }
            scholarityConfigId = req.query.scholarityConfigId;
            if (!Array.isArray(levels) || levels.length === 0) {
                return res.status(400).json({ message: 'Veuillez insérer au moins un bloc' });
            }
            const otherLevelsNames = (await this.levelModel.find({ scholarityConfigId })).map((lvl) => lvl.name);
            const levelsToInsert = [];
            for (const lvl of levels) {
                const isDublicated = comparerSansEspacesEtCases(lvl.name, otherLevelsNames);
                if (isDublicated) return res.status(400).json({ message: `Le nom du niveau "${lvl.name}" existe dejà, merci de saisir un autre nom !` });
                const newLevel = new this.levelModel({
                    name: lvl.name,
                    scholarityConfigId: scholarityConfigId
                });
                levelsToInsert.push(newLevel);
            }
            const savedLevels = await this.levelModel.insertMany(levelsToInsert);
            const config = await this.scholariteConfigModel.findById(req.query.scholarityConfigId);
            config.levels.push(...savedLevels.map((lvl) => lvl._id));
            await config.save();
            res.status(201).json({ message: 'Levels ajoutés avec succès', savedLevels });

        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getOneLevel(req, res) {
        const { levelId } = req.params;
        try {
            const level = await this.levelModel.findById(levelId);
            if (!level) return res.status(404).json({ message: "Niveau non trouvé" });
            res.status(200).json(level);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllLevels(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const levels = await this.levelModel.find({ scholarityConfigId });
            res.status(200).json(levels);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllLevelsPagination(req, res) {
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination;
        const {search} = req.query
        try {
            let query= { scholarityConfigId }
            if (search){
                query.name = { $regex: search, $options: 'i' };
            }
            const levels = await this.levelModel.find(query)
                .skip((page - 1) * limit)
                .limit(limit);
            const totalLevels = await this.levelModel.countDocuments(query);
            res.status(200).json({
                data: levels,
                totalPages: Math.ceil(totalLevels / limit),
                currentPage: page,
            })
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }

    async updateLevel(req, res) {
        const { id } = req.params;
        try {
            if (req.body.name === "") return res.status(400).json({ message: "Name is required" });
            const level = await this.levelModel.findById(id);
            if (!level) return res.status(404).json({ message: "Level not found" });
            const config = await this.scholariteConfigModel.findById(level.scholarityConfigId);
            if (!config) return res.status(404).json({ message: "ScholarityConfig not found" });
            const otherLevels = await this.levelModel.find({ scholarityConfigId: level.scholarityConfigId });
            const isDublicateLevelNames = comparerSansEspacesEtCases(req.body.name, otherLevels.map((l) => {
                if (l._id.toString() !== id) {
                    return l.name;
                }
            }));
            if (isDublicateLevelNames) {
                return res.status(400).json({ message: `Le nom du niveau "${req.body.name}" existe dejà, merci de saisir un autre nom !` });
            }
            level.name = req.body.name;
            await level.save();
            res.status(200).json(level);
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async deleteLevel(req, res) {
        const { id } = req.params;
        try {
            const level = await this.levelModel.findById(id);
            if (!level) return res.status(404).json({ message: "Level not found" });
            await level.deleteOne();
            const config = await this.scholariteConfigModel.findById(level.scholarityConfigId);
            if (!config) return res.status(404).json({ message: "ScholarityConfig not found" });
            config.levels.pull(level._id);
            await config.save();
            res.status(200).json({ message: "Level deleted successfully" });
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
}

module.exports = LevelService;