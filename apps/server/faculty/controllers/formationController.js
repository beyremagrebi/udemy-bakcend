const Filiere = require('../models/Filiere.js');
const Formation = require('../models/Formation.js');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig.js');
const { comparerSansEspacesEtCases } = require('../../utils/nameCheck.js');
const LevelAndFiliere = require('../models/Niveau.js');
const Parcours = require('../models/Parcours.js');
const Speciality = require('../models/Speciality.js');
const { GenerateLevelsByFiliereId } = require('./levelAndFiliereController.js');


module.exports = {
  async createFormation(req, res) {
    const formations = req.body; // Assuming the request body is an array of formation objects

    try {
      const user = req.user;
      let scholarityConfigId;
      let savedFormations;

      if (user) { // todo : check the user role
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
        const otherFormationsNames = (await Formation.find({ scholarityConfigId })).map((formation) => formation.name);

        const formationsToInsert = [];
        for (const formation of formations) {
          if (!formation.name || formation.name === "") return res.status(400).json({ message: "The name is required" });
          if (!formation.nbrNiveaux || formation.nbrNiveaux === 0) return res.status(400).json({ message: "Le nombre de nivau is required" });
          if (!formation.type) return res.status(400).json({ message: "Le type est obligatoire" });
          const isDublicated = comparerSansEspacesEtCases(formation.name, otherFormationsNames);
          if (isDublicated) {
            return res.status(400).json({ message: `Le nom de la formation "${formation.name}" existe dejà, merci de saisir un autre nom !` });
          }

          const newFormation = new Formation({
            name: formation.name,
            nbrNiveaux: formation.nbrNiveaux,
            type: formation.type,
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
      const formations = await Formation.find({ scholarityConfigId }).populate({
        path: 'filieres',
        populate: [
          { path: "niveaux" }
        ]
      });
      res.status(200).json(formations);
    } catch (error) {
      res.status(500).json({ error });
    }
  },

  async getAllFormationPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { name, type, nbrNiveaux } = req.query;
    const { page, limit } = req.pagination; // Get pagination parameters from request

    try {
      let filter = { scholarityConfigId };
      if (name) filter.name = { $regex: name, $options: 'i' };
      if (type) filter.type = type;
      // Handle interval for nbrNiveaux like `1,3`
    if (nbrNiveaux) {
      const [min, max] = nbrNiveaux.split(',').map(Number);
      if (!isNaN(min) && !isNaN(max)) {
        filter.nbrNiveaux = { $gte: min, $lte: max };
      } else if (!isNaN(min)) {
        filter.nbrNiveaux = min; // fallback to exact match if malformed
      }
    }
      const formations = await Formation.find(filter)
        .populate({
          path: 'filieres',
          populate: [
            { path: 'niveaux' }
          ]
        })
        .skip((page - 1) * limit)
        .limit(limit);

      // Get total count for pagination info
      const totalFormations = await Formation.countDocuments({ scholarityConfigId });

      res.status(200).json({
        data: formations,
        totalPages: Math.ceil(totalFormations / limit),
        currentPage: page,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: 'Internal server error' });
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

  /**
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async updateFormation(req, res) {
    // retrieve the id from the request.params;
    const { id } = req.params;
    try {
      // find formation by the id
      const formation = await Formation.findById(id);
      // if the formation not found return 404 error
      if (!formation) return res.status(404).json({ message: "Formation not found" });
      // if the name is empty return 400 error
      if (req.body.name === "") return res.status(400).json({ message: "Name is required" });
      if (!req.body.nbrNiveaux || req.body.nbrNiveaux === 0) return res.status(400).json({ message: "Nombre de niveau is required" });
      // Check if the type is empty
      if (!req.body.type) return res.status(400).json({ message: "Le type est obligatoire" });
      // check if the name already exists
      const otherFormations = await Formation.find({ scholarityConfigId: formation.scholarityConfigId });
      const isDuplicateFormationNames = comparerSansEspacesEtCases(req.body.name, otherFormations.map((f) => {
        if (f._id.toString() !== id) {
          return f.name;
        }
      }))
      // if the name already exists return 400 error
      if (isDuplicateFormationNames) return res.status(400).json({ message: `Le nom de la formation "${req.body.name}" existe déjà, merci de saisir un autre nom !` });
      // update the formation
      formation.name = req.body.name;
      formation.nbrNiveaux = req.body.nbrNiveaux;
      formation.type = req.body.type;
      await formation.save();

      // Delete existing levels associated with the formation and generate new levels
      if (formation) {
        const filiere = await Filiere.findOne({ formation: formation._id });
        if (filiere) {
          await LevelAndFiliere.deleteMany({ filiere: filiere._id });
          const newLevels = await GenerateLevelsByFiliereId(filiere._id);
          filiere.niveaux = [];
          const saved = await filiere.save();
          saved.niveaux.push(...newLevels.map(level => level._id));
          await saved.save();
        }
      }

      // Find the associated filiere and update its name
      const filiere = await Filiere.findOne({ formation: formation._id });
      if (filiere) {
        filiere.name = `${formation.name} en ${filiere.mention}`;
        await filiere.save();
        // Update the corresponding LevelAndFiliere names
        const levels = await LevelAndFiliere.find({ filiere: filiere._id });
        for (const level of levels) {
          const levelSuffix = level.level === 1 ? "ère" : "ème";
          level.name = `${level.level}${levelSuffix} ${filiere.name}`;
          await level.save();

          // Update the associated Parcours names
          const parcours = await Parcours.find({ niveau: level._id });
          for (const parcour of parcours) {
            // Find the associated specialty for each parcours
            const specialty = await Speciality.findById(parcour.speciality);
            if (specialty) {
              parcour.name = `${level.name}- ${specialty.name}`;
              await parcour.save();
            }
          }
        }
      }
      // return the updated formation
      res.status(200).json(formation);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  }
  ,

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
