const Filiere = require('../../../models/scholarity/faculty/Filiere.js');
const Formation = require('../../../models/scholarity/faculty/Formation.js');
const { UniversityScholarityConfig } = require('../../../models/scholarity/ScholarityConfig.js');


module.exports = {
  async createFormation(req, res) {
    const formations = req.body; // Assuming the request body is an array of formation objects

    try {
      const user = req.user;
      let scholarityConfigId;
      let savedFormations;

      if (user.role === 'company-admin') {
        if (!req.query.scholarityConfigId) {
          return res.status(400).json({ message: 'scholarityConfigId is required' });
        }
        scholarityConfigId = req.query.scholarityConfigId;
        //check if the scholarityConfigId is valid
        const config = await UniversityScholarityConfig.findById(scholarityConfigId);
        if (!config) {
          return res.status(400).json({ message: 'scholarityConfigId is not valid' });
        }
        const existingFormationName = new Set(
          (await Formation.find({ scholarityConfigId })).map((formation) => formation.name.toLowerCase())
        );

        const formationsToInsert = [];
        for (const formation of formations) {

          if (existingFormationName.has(formation.name.toLowerCase())) {
            return res.status(400).json({ message: `Le nom de la formation existe dejà :${formation.name}, merci de saisir un autre nom !` });
          }

          const newFormation = new Formation({
            name: formation.name,
            nbrNiveaux: formation.nbrNiveaux,
            scholarityConfigId: scholarityConfigId,
          });

          formationsToInsert.push(newFormation);
          existingFormationName.add(formation.name);
        }
        // Insert formations into the database
        savedFormations = await Formation.insertMany(formationsToInsert);
        //update the scholarityConfig
        config.formations.push(...savedFormations.map((formation) => formation._id));
        await config.save();
      } else {
        return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
      }

      res.status(200).json({ message: 'Formations ajoutés avec succès', savedFormations });

    } catch (error) {
      console.log(error)
      res.status(500).json({ message: "Internal server error", error: error.message });
    }

  },

  async getAllFormation(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      // Retrieve all formations with the specified
      const formations = await Formation.find({ scholarityConfigId }).populate('filieres');
      res.status(200).json(formations);
    } catch (error) {
      res.status(500).json({ error });
    }
  },

  async getOneFormation(req, res) {
    try {
      const { formationId } = req.params;
      const formation = await Formation.findById(formationId);
      if (!formation) return res.status(404).json({ message: "Formation non trouvé" });
      res.status(200).json(formation);
    } catch (error) {
      res.status(500).json({ message: "Internal server error", error: error.message });

    }
  },
  async deleteFormation(req, res) {
    const { id } = req.params;
    try {
      const formation = await Formation.findById(id);
      if (!formation) return res.status(404).json({ message: "Formation not found" });
      const config = await UniversityScholarityConfig.findById(formation.scholarityConfigId);
      // --------------------------- if the config not found skip this part
      config && config.formations.pull(formation._id);
      config && await config.save();
      // ---------------------------
      await Filiere.deleteMany({ formation: formation._id });
      await formation.deleteOne();
      res.status(200).json({ message: "Formation deleted" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  }

}
