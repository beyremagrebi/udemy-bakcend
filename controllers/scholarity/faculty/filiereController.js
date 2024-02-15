const Filiere = require('../../../models/scholarity/faculty/Filiere.js');
const { UniversityScholarityConfig } = require('../../../models/scholarity/ScholarityConfig.js');
const Formation = require('../../../models/scholarity/faculty/Formation.js');
const Departement = require('../../../models/scholarity/faculty/Departement.js');
const { GenerateLevelsByFiliereId } = require('./levelAndFiliereController.js');
const { comparerSansEspacesEtCases } = require('../../../utils/nameCheck.js');
const LevelAndFiliere = require('../../../models/scholarity/faculty/Niveau.js');

module.exports = {
  async CreateFiliere(req, res) {
    const filieres = req.body; // Assuming the request body is an array of filiere objects
    try {
      const user = req.user;
      let scholarityConfigId;
      let savedFilieres;
      let savedLevels;
      let formationsToUpadate = [];
      let departementsToUpadate = [];

      if (user) { // todo check for the user role
        if (!req.query.scholarityConfigId) {
          return res.status(400).json({ message: 'scholarityConfigId is required' });
        }
        scholarityConfigId = req.query.scholarityConfigId;

        const otherFIlieres = (await Filiere.find({ scholarityConfigId })).map((filiere) => filiere.name);

        const filieresToInsert = [];
        for (const filiere of filieres) {

          const formation = await Formation.findOne({ _id: filiere.formation });
          if (!formation) {
            return res.status(400).json({ message: `La formation n'existe pas` });
          }
          const isDublicated = comparerSansEspacesEtCases(`${formation.name} en ${filiere.mention}`, otherFIlieres);
          if (isDublicated) return res.status(400).json({ message: `Le nom de la filèire existe dejà : ${formation.name} en ${filiere.mention}, merci de saisir un autre nom !` });
          formationsToUpadate.push(formation);

          const departement = await Departement.findById(filiere.departement);
          if (!departement) {
            return res.status(400).json({ message: `Le departement n'existe pas` });
          }
          departementsToUpadate.push(departement);

          const newFiliere = new Filiere({
            name: `${formation.name} en ${filiere.mention}`,
            mention: filiere.mention,
            formation: filiere.formation,
            scholarityConfigId: scholarityConfigId,
            departement: filiere.departement,
          });

          filieresToInsert.push(newFiliere);
        }
        // Insert filieres into the database
        savedFilieres = await Filiere.insertMany(filieresToInsert);
        //update the formation and departement

        await Promise.all(formationsToUpadate.map(async (formation) => {
          formation.filieres.push(...savedFilieres.map((filiere) => filiere._id));
          await formation.save();
        }));
        await Promise.all(departementsToUpadate.map(async (departement) => {
          departement.filieres.push(...savedFilieres.map((filiere) => filiere._id));
          await departement.save();
        }
        ));
        //generate levels for each filiere
        await Promise.all(savedFilieres.map(async (filiere) => {
          const levels = await GenerateLevelsByFiliereId(filiere._id);
          //uopdate the filiere
          filiere.niveaux.push(...levels.map((level) => level._id));
          await filiere.save();
          savedLevels = levels;
        }));

        //update the scholarityConfig
        const config = await UniversityScholarityConfig.findById(scholarityConfigId);
        config.filieres.push(...savedFilieres.map((filiere) => filiere._id));
        await config.save();
      } else {
        return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
      }

      res.status(200).json({ message: 'Filieres ajoutés avec succès', savedFilieres, savedLevels });

    } catch (error) {
      res.status(500).json({ message: "Internal server error", error: error.message });
    }
  },
  async getAllFiliere(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const filieres = await Filiere.find({ scholarityConfigId }).populate('departement formation').populate({
        path: "niveaux",
        populate: [{ path: "parcours" }]
      });
      res.status(200).json(filieres);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getOneFiliere(req, res) {
    const { filiereId } = req.params;
    try {
      const filiere = await Filiere.findById(filiereId).populate("niveaux");
      if (!filiere) return res.status(404).json({ message: "Filière non trouvé" });
      res.status(200).json(filiere);
    } catch (error) {
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getFiliereByDepartement(req, res) {
    const { departementId } = req.params;
    try {
      const departement = await Departement.findById(departementId);
      if (!departement) return res.status(404).json({ message: "Departement not found" });
      const filieres = await Filiere.find({ departement: departement._id });
      res.status(200).json(filieres);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  /**
   * Asynchronous function to update a filiere
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async updateFiliere(req, res) {
    // Extracting parameters from request
    const { id } = req.params;
    const { formation, departement, mention } = req.body;

    try {
      // Finding the filiere by its ID
      const filiere = await Filiere.findById(id);

      // If filiere is not found, return a 404 response
      if (!filiere) return res.status(404).json({ message: "Filière not found" });
      // Check if the new name is empty
      if (mention === "") return res.status(400).json({ message: "Mention is required" });

      // Finding other filieres in the same scholarityConfig
      // const otherFilieres = await Filiere.find({ scholarityConfigId: filiere.scholarityConfigId });

      // Checking for duplicate names
      // let duplicateNameFound = false;
      // otherFilieres.forEach((f) => {
      //   if (f.mention.toUpperCase() === name.toUpperCase() && f._id.toString() !== id) {
      //     duplicateNameFound = true;
      //   }
      // });
      // if (duplicateNameFound) return res.status(400).json({ message: `Le mention de filière existant : ${mention}` });

      // Updating filiere's name
      filiere.mention = mention;
      const otherFilieres = await Filiere.find({ scholarityConfigId: filiere.scholarityConfigId });


      const oldFormation = await Formation.findById(filiere.formation);
      const isFormationUpdated = formation && formation !== filiere.formation;
      let newFormation;
      // Updating filiere's formation if provided
      if (formation && formation !== filiere.formation) {
        // Handling the old and new formations
        oldFormation && oldFormation.filieres.pull(filiere._id);

        newFormation = await Formation.findById(formation);
        if (!newFormation) return res.status(404).json({ message: "Formation not found" });

        newFormation.filieres.push(filiere._id);
        filiere.formation = formation;
      }

      // Updating filiere's departement if provided
      if (departement && departement !== filiere.departement) {
        // Handling the old and new departements
        const oldDepartement = await Departement.findById(filiere.departement);
        oldDepartement && oldDepartement.filieres.pull(filiere._id);

        const newDepartement = await Departement.findById(departement);
        if (!newDepartement) return res.status(404).json({ message: "Departement not found" });

        newDepartement.filieres.push(filiere._id);
        filiere.departement = departement;

        oldDepartement && await oldDepartement.save();
        await newDepartement.save();
      }
      let isDublicateFiliereNames;
      let dublicateNameString;
      if (isFormationUpdated) {
        filiere.name = `${newFormation.name} en ${mention ? mention : filiere.mention}`
        isDublicateFiliereNames = comparerSansEspacesEtCases(`${newFormation.name} en ${mention ? mention : filiere.mention}`, otherFilieres.map((f) => {
          if (f._id.toString() !== id) {
            return f.name;
          }
        }));
        if (isDublicateFiliereNames) dublicateNameString = `${newFormation.name} en ${mention ? mention : filiere.mention}`;
      } else {
        filiere.name = `${oldFormation.name} en ${mention ? mention : filiere.mention}`
        isDublicateFiliereNames = comparerSansEspacesEtCases(`${oldFormation.name} en ${mention ? mention : filiere.mention}`, otherFilieres.map((f) => {
          if (f._id.toString() !== id) {
            return f.name;
          }
        }));
        if (isDublicateFiliereNames) dublicateNameString = `${oldFormation.name} en ${mention ? mention : filiere.mention}`;
        const levelsToUpdate = await LevelAndFiliere.find({ filiere: filiere._id });
        for (const lvl of levelsToUpdate) {
          const niv = lvl.name.split(" ")[0];
          lvl.name = `${niv} ${oldFormation.name} en ${mention ? mention : filiere.mention}`
        }
      }
      if (isDublicateFiliereNames) return res.status(400).json({ message: `Le nom de la filèire existe dejà : ${dublicateNameString}, merci de saisir un autre nom !` });
      oldFormation && await oldFormation.save();
      await newFormation.save();
      // Saving the updated filiere
      await filiere.save();
      if (newFormation) {
        await LevelAndFiliere.deleteMany({ filiere: filiere._id });
        const newLevels = await GenerateLevelsByFiliereId(filiere._id);
        filiere.niveaux = [];
        const saved = await filiere.save();
        saved.niveaux.push(...newLevels.map(level => level._id));
        await saved.save();
      }
      res.status(200).json(filiere);
    } catch (error) {
      // Logging the error
      console.log(error);

      // Returning a 500 internal server error response
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async deleteFiliere(req, res) {
    const { id } = req.params;
    try {
      const filiere = await Filiere.findById(id);
      if (!filiere) return res.status(404).json({ message: "Filier not found" });
      const config = await UniversityScholarityConfig.findById(filiere.scholarityConfigId);
      config && config.filieres.pull(filiere._id);
      config && await config.save();
      await filiere.deleteOne();
      res.status(200).json({ message: "Filière deleted" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
}
