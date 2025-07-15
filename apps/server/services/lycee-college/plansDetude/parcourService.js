const { comparerSansEspacesEtCases } = require("../../../utils/nameCheck");

class ParcourService {
    constructor(parcourModel, scholariteConfigModel, scholariteType) {
        this.parcourModel = parcourModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
    }
    async createParcour(req, res) {
        const parcours = req.body;
        try {
            let scholarityConfigId;
            if (!req.query.scholarityConfigId) {
                return res.status(400).json({ message: 'scholarityConfigId is required' });
            }
            scholarityConfigId = req.query.scholarityConfigId;
            if (!Array.isArray(parcours) || parcours.length === 0) {
                return res.status(400).json({ message: 'Veuillez insérer au moins un bloc' });
            }
            const otherParcoursNames = (await this.parcourModel.find({ scholarityConfigId })).map((prc) => prc.name);
            const parcoursToInsert = [];
            for (const parc of parcours) {
                const isDublicate = comparerSansEspacesEtCases(parc.name, otherParcoursNames);
                if (isDublicate) return res.status(400).json({ message: `Le nom du parcour "${parc.name}" existe dejà, merci de saisir un autre nom !` });
                const newParcour = new this.parcourModel({
                    name: parc.name,
                    scholarityConfigId: scholarityConfigId,
                    levels: parc.levels,
                });
                parcoursToInsert.push(newParcour);
            }
            const savedParcours = await this.parcourModel.insertMany(parcoursToInsert);
            const config = await this.scholariteConfigModel.findById(req.query.scholarityConfigId);
            config.parcours.push(...savedParcours.map((prc) => prc._id));
            await config.save();
            res.status(201).json({ message: 'Parcours ajoutés avec succès', savedParcours });
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }

    async getOneParcour(req, res) {
        const { id } = req.params;
        try {
            const parcour = await this.parcourModel.findById(id);
            if (!parcour) return res.status(404).json({ message: "Parcour non trouvé" });
            res.status(200).json(parcour);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }

    async getAllParcours(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const parcours = await this.parcourModel.find({ scholarityConfigId });
            res.status(200).json(parcours);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllParcoursPagination(req, res) {
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination;
        const {search, level} = req.query
        try {
            let query={ scholarityConfigId }
            if (search){
                query.name = { $regex: search, $options: 'i' };
            }
            if (level) {
                query.levels = { $in: [level] };
            }
            const parcours = await this.parcourModel
                .find(query)
                .populate("levels") // Populate the levels field
                .skip((page - 1) * limit)
                .limit(limit);

            const totalLevels = await this.parcourModel.countDocuments(query);
            res.status(200).json({
                data: parcours,
                totalPages: Math.ceil(totalLevels / limit),
                currentPage: page,
            });
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async updateParcour(req, res) {
        const { id } = req.params;
        try {
            if (req.body.name === "") return res.status(400).json({ message: "Name is required" });
            const parcour = await this.parcourModel.findById(id);
            if (!parcour) return res.status(404).json({ message: "Parcour not found" });
            const config = await this.scholariteConfigModel.findById(parcour.scholarityConfigId);
            if (!config) return res.status(404).json({ message: "ScholarityConfig not found" });

            const otherParcours = await this.parcourModel.find({ scholarityConfigId: parcour.scholarityConfigId });
            const isDublicateParcourNames = comparerSansEspacesEtCases(req.body.name, otherParcours.map((l) => {
                if (l._id.toString() !== id) {
                    return l.name;
                }
            }));
            if (isDublicateParcourNames) {
                return res.status(400).json({ message: `Le nom du parcour "${req.body.name}" existe dejà, merci de saisir un autre nom !` });
            }
            parcour.name = req.body.name;
            parcour.levels = req.body.levels
            await parcour.save();
            res.status(200).json(parcour);
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async deleteParcour(req, res) {
        const { id } = req.params;
        try {
            const parcour = await this.parcourModel.findById(id);
            if (!parcour) return res.status(404).json({ message: "Parcour not found" });
            await parcour.deleteOne();
            const config = await this.scholariteConfigModel.findById(parcour.scholarityConfigId);
            if (!config) return res.status(404).json({ message: "ScholarityConfig not found" });
            config.parcours.pull(parcour._id);
            await config.save();
            res.status(200).json({ message: "Level deleted successfully" });
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async getLevelsByParcour(req, res) {
        const { parcourId } = req.params;
        try {
            const parcour = await this.parcourModel.findById(parcourId).populate("levels");
            if (!parcour) {
                return res.status(404).json({ message: "Parcour not found" });
            }
            res.status(200).json(parcour.levels);
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async getParcoursByLevel(req, res) {
      try {
          const { levelId } = req.params;
          const parcours = await this.parcourModel.find({ levels: levelId });
          res.status(200).json(parcours);
      } catch (error) {
          console.error(error);
          res.status(500).json({ message: "Internal Server Error" });
      }
  }
}

module.exports = ParcourService;
