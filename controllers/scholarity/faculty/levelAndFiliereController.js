const Filiere = require('../../../models/scholarity/faculty/Filiere.js');
const { UniversityScholarityConfig } = require('../../../models/scholarity/ScholarityConfig.js');
const Formation = require('../../../models/scholarity/faculty/Formation.js');
const LevelAndFiliere = require('../../../models/scholarity/faculty/Niveau.js');



module.exports = {
  async GenerateLevels(req, res) {
    const levelAndFilieres = req.body; // Assuming the request body is an array of filiere objects
    try {
      const user = req.user;
      let scholarityConfigId;
      let savedLevelAndFilieres;

      if (user) { // todo ; check the user role
        if (!req.query.scholarityConfigId) {
          return res.status(400).json({ message: 'scholarityConfigId is required' });
        }
        scholarityConfigId = req.query.scholarityConfigId;
        const existingLevelAndFiliereName = new Set(
          (await LevelAndFiliere.find({ scholarityConfigId })).map((levelAndFiliere) => levelAndFiliere.name.toLowerCase())
        );

        const levelAndFilieresToInsert = [];
        for (const levelAndFiliere of levelAndFilieres) {

          //find the filiere 
          const filiere = await Filiere.findOne({ _id: levelAndFiliere.filiere });
          if (!filiere) {
            return res.status(400).json({ message: `La filière n'existe pas` });
          }
          //find the formation
          const formation = await Formation.findOne({ _id: filiere.formation });
          if (!formation) {
            return res.status(400).json({ message: `La formation n'existe pas` });
          }
          //for each  formation.nbNiveaux we create a levelAndFiliere 

          for (let i = 1; i <= formation.nbrNiveaux; i++) {

            const newLevelAndFiliere = new LevelAndFiliere({
              name: `${i} ${filiere.name} `,
              filiere: filiere._id,
              level: i,

              scholarityConfigId: scholarityConfigId,
            });

            levelAndFilieresToInsert.push(newLevelAndFiliere);
            existingLevelAndFiliereName.add(levelAndFiliere.name);
          }
          // Insert filieres into the database
          savedLevelAndFilieres = await LevelAndFiliere.insertMany(levelAndFilieresToInsert);
          //update the formation

          //update the scholarityConfig
          const config = await UniversityScholarityConfig.findById(scholarityConfigId);
          config.niveaux.push(...savedLevelAndFilieres.map(level => level._id));
          await config.save();
        }

      } else {
        return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
      }
      res.status(200).json({ message: 'Niveaux et filières ajoutés avec succès', savedLevelAndFilieres });
    } catch (error) {
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  },
  async getAllLevels(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const levels = await LevelAndFiliere.find({ scholarityConfigId }).populate({
        path: "filiere",
        populate: [
          { path: "departement", populate: [{ path: "domaine" }] }
        ]
      }).populate("parcours");
      res.status(200).json(levels);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getOneLevel(req, res) {
    const { levelId } = req.params;
    try {
      const level = await LevelAndFiliere.findById(levelId);
      if (!level) return res.status(404).json({ message: "Niveau non trouvé" });
      res.status(200).json(level);
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  },


  async GenerateLevelsByFiliereId(filiereId) {
    try {
      const levelAndFilieresToInsert = [];
      const filiere = await Filiere.findById(filiereId);

      const config = await UniversityScholarityConfig.findById(filiere.scholarityConfigId);

      const existingLevelAndFiliereName = new Set(
        (await LevelAndFiliere.find({ scholarityConfigI: config._id })).map((levelAndFiliere) => levelAndFiliere.name.toLowerCase())
      );

      const formation = await Formation.findOne({ _id: filiere.formation });

      //for each  formation.nbNiveaux we create a levelAndFiliere 

      for (let i = 1; i <= formation.nbrNiveaux; i++) {

        const newLevelAndFiliere = new LevelAndFiliere({
          name: `${i === 1 ? `${i}ère` : `${i}ème`} ${filiere.name} `,
          filiere: filiere._id,
          level: i,
          scholarityConfigId: config._id,
        });

        levelAndFilieresToInsert.push(newLevelAndFiliere);
        existingLevelAndFiliereName.add(newLevelAndFiliere.name);
      }
      // Insert filieres into the database
      const savedLevelAndFilieres = await LevelAndFiliere.insertMany(levelAndFilieresToInsert);
      //update the formation

      //update the scholarityConfig
      config.niveaux.push(...savedLevelAndFilieres.map(level => level._id));
      await config.save();

      //return the savedLevelAndFilieres array
      return savedLevelAndFilieres;

    } catch (error) {
      console.log(error);
      return null;
    }
  },
  async getLevelByFiliere(req, res) {
    const { filiereId } = req.params;
    try {
      const filiere = await Filiere.findById(filiereId);
      if (!filiere) return res.status(404).json({ message: "Filiere not found" })
      const levels = await LevelAndFiliere.find({ filiere: filiereId }).populate({
        path: "filiere",
        populate: [
          { path: "departement", populate: [{ path: "domaine" }] }
        ]
      }).populate("parcours");
      res.status(200).json(levels);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async deleteLevel(req, res) {
    const { id } = req.params;
    try {
      const level = await LevelAndFiliere.findById(id);
      if (!level) return res.status(404).json({ message: "Level not found" });
      const config = await UniversityScholarityConfig.findById(level.scholarityConfigId);
      config && config.niveaux.pull(level._id);
      config && await config.save();
      await level.deleteOne();
      res.status(200).json({ message: "Level deleted" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal server error" });
    }
  },

  async  updateLevelWithSousPeriodes(req, res) {
    const { levelId } = req.params;
    const { sousPeriodes } = req.body;

    try {
        // Find the level by ID
        const level = await LevelAndFiliere.findById(levelId);
        if (!level) {
            return res.status(404).json({ message: "Level not found" });
        }

        // Update the sous périodes for the level
        level.sousPeriodes = sousPeriodes;

        // Save the updated level
        await level.save();

        return res.status(200).json({ message: "Level updated successfully", level });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal server error" });
    }
}
,


};
