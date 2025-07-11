const { comparerSansEspacesEtCases } = require("../../../utils/nameCheck");

class SectionService {
    constructor(sectionModel, scholariteConfigModel, scholariteType) {
        this.sectionModel = sectionModel;
        this.scholariteConfigModel = scholariteConfigModel;
        this.scholariteType = scholariteType;
    }
    async createSections(req, res) {
        const sections = req.body;
        try {
            let scholarityConfigId;
            if (!req.query.scholarityConfigId) {
                return res.status(400).json({ message: 'scholarityConfigId is required' });
            }
            scholarityConfigId = req.query.scholarityConfigId;
            if (!Array.isArray(sections) || sections.length === 0) {
                return res.status(400).json({ message: 'Veuillez insérer au moins une section' });
            }
            const otherSectionsNames = (await this.sectionModel.find({ scholarityConfigId })).map((section) => section.name);
            const sectionsToInsert = [];
            for (const section of sections) {
                const isDublicated = comparerSansEspacesEtCases(section.name, otherSectionsNames);
                if (isDublicated) return res.status(400).json({ message: `Le nom de la section "${section.name}" existe dejà, merci de saisir un autre nom !` });
                const newSection = new this.sectionModel({
                    name: section.name,
                    levels: section.levels,
                    parcours: section.parcours,
                    scholarityConfigId: scholarityConfigId
                });
                sectionsToInsert.push(newSection);
            }
            const savedSections = await this.sectionModel.insertMany(sectionsToInsert);
            const config = await this.scholariteConfigModel.findById(req.query.scholarityConfigId);
            config.sections.push(...savedSections.map((section) => section._id));
            await config.save();
            res.status(201).json({ message: 'Sections ajoutées avec succès', savedSections });
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async getAllSections(req, res) {
        const { scholarityConfigId } = req.params;
        try {
            const sections = await this.sectionModel
                .find({ scholarityConfigId })
                .populate("levels", "name") // Populate levels and only include the "name" field
                .populate("parcours", "name"); // Populate parcours and only include the "name" field

            res.status(200).json(sections);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: "Internal server error" });
        }
    }
    async getAllSectionsPagination(req, res) {
        const { scholarityConfigId } = req.params;
        const { page, limit } = req.pagination;
        const { search,parcour,level } = req.query;
        try {
            let query={ scholarityConfigId }
            if (search){
                query.name = { $regex: search, $options: 'i' };
            }
            if(parcour){
                query.parcours = parcour;
            }
            if(level){
                query.levels = level;
            }
            const sections = await this.sectionModel.find(query)
                .skip((page - 1) * limit)
                .limit(limit);
            const totalSections = await this.sectionModel.countDocuments(query);
            res.status(200).json({
                data: sections,
                totalPages: Math.ceil(totalSections / limit),
                currentPage: page,
            })
        } catch (error) {
            console.error(error); // Log error to console
            res.status(500).json({ message: "Internal Server Error" });
        }
    }
    async getOneSection(req, res) {
        const { id } = req.params;
        try {
            const section = await this.sectionModel.findById(id);
            if (!section) return res.status(404).json({ message: 'Section not found' });
            res.status(200).json(section);
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
    async updateSection(req, res) {
        const { id } = req.params;
        const { name, levels, parcours } = req.body;
        try {
            const section = await this.sectionModel.findById(id);
            if (!section) return res.status(404).json({ message: 'Section not found' });
            const otherSections = await this.sectionModel.find({ scholarityConfigId: section.scholarityConfigId });
            const isDublicateSectionNames = comparerSansEspacesEtCases(name, otherSections.map((s) => {
                if (s._id.toString() !== id) {
                    return s.name;
                }
            }));
            if (isDublicateSectionNames) {
                return res.status(400).json({ message: `Le nom de la section "${name}" existe dejà, merci de saisir un autre nom !` });
            }
            section.name = name;
            section.levels = levels;
            section.parcours = parcours;
            await section.save();
            res.status(200).json({ message: 'Section updated successfully', section });
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }

    async deleteSection(req, res) {
        const { id } = req.params;
        try {
            const section = await this.sectionModel.findById(id);
            if (!section) return res.status(404).json({ message: 'Section not found' });
            await section.deleteOne();
            const config = await this.scholariteConfigModel.findById(section.scholarityConfigId);
            if (!config) return res.status(404).json({ message: 'ScholarityConfig not found' });
            config.sections.pull(section._id);
            await config.save();
            res.status(200).json({ message: 'Section deleted successfully' });
        } catch (error) {
            console.log(error);
            res.status(500).json({ message: 'Internal server error' });
        }
    }

    async getSectionsByLevel(req, res) {
      try {
          const { levelId } = req.params;
          const sections = await this.sectionModel.find({ levels: levelId });
          res.status(200).json(sections);
      } catch (error) {
          console.error(error);
          res.status(500).json({ message: "Internal Server Error" });
      }
  }

  async getSectionsByParcour(req, res) {
      try {
          const { parcourId } = req.params;
          const sections = await this.sectionModel.find({ parcours: parcourId });
          res.status(200).json(sections);
      } catch (error) {
          console.error(error);
          res.status(500).json({ message: "Internal Server Error" });
      }
  }
}

module.exports = SectionService;
