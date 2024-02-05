const Parcours = require('../../../models/scholarity/faculty/Parcours.js');
const { UniversityScholarityConfig } = require('../../../models/scholarity/ScholarityConfig.js');
const Speciality = require('../../../models/scholarity/faculty/Speciality.js');
const LevelAndFiliere = require('../../../models/scholarity/faculty/Niveau.js');





module.exports = {
  //associating a levelAndFiliere to a speciality
  //req.body = {specialityId,levelAndFiliereId}
  async CreateParcours(req, res) {
    const parcoursArray = req.body; // Assuming the request body is an array of parcours objects
    let parcoursToAdd = [];
    let levelsIds = [];
    try {
      const user = req.user;
      let scholarityConfigId;

      if (user.role === 'company-admin') {
        if (!req.query.scholarityConfigId) {
          return res.status(400).json({ message: 'scholarityConfigId is required' });
        }
        scholarityConfigId = req.query.scholarityConfigId;
      } else {
        scholarityConfigId = user.scholarityConfigId;
      }


      //check if the scholarityConfigId is valid
      const scholarityConfig = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!scholarityConfig) {
        return res.status(400).json({ message: 'scholarityConfigId is not valid' });
      }

      for (const par in parcoursArray) {
        //check if the specialityId is valid
        const speciality = await Speciality.findOne({ _id: parcoursArray[par].speciality });
        if (!speciality) {
          return res.status(400).json({ message: 'specialityId is not valid' });
        }

        //check valid levels in parcoursArray[par].niveaux

        for (const level in parcoursArray[par].niveaux) {
          //check if specialityId is valid
          const speciality = await Speciality.findOne({ _id: parcoursArray[par].speciality });
          if (!speciality) {
            return res.status(400).json({ message: 'niveauId is not valid' });
          }
          const levelAndFiliere = await LevelAndFiliere.findOne({ _id: parcoursArray[par].niveaux[level] });
          if (!levelAndFiliere) {
            return res.status(400).json({ message: 'niveauId is not valid' });
          }

          levelsIds.push(levelAndFiliere._id);
          //for each parcours object, create a new parcours
          let newParcours = await Parcours.create(
            {
              name: `${levelAndFiliere.name}- ${speciality.name}`,
              speciality: speciality._id,
              niveau: levelAndFiliere._id,
              scholarityConfigId: scholarityConfigId
            }
          );
          //update the speciality
          await Speciality.updateOne(
            { _id: speciality._id },
            { $push: { parcours: newParcours._id } }
          );
          await LevelAndFiliere.updateOne(
            { _id: levelAndFiliere._id },
            { $push: { parcours: newParcours._id } }
          );
          //update the scholarityConfig
          scholarityConfig.parcours.push(newParcours);
          await scholarityConfig.save();
          parcoursToAdd.push(newParcours);
        }

      }
      return res.status(200).json({ message: 'Parcours created successfully', parcoursToAdd });


    } catch (error) {
      return res.status(500).json({ message: error.message });
    }
  },
  async getAllParcours(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const parcours = await Parcours.find({ scholarityConfigId }).populate('speciality niveau');
      res.status(200).json(parcours);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getOneParcours(req, res) {
    const { parcoursId } = req.params;
    try {
      const parcours = await Parcours.findById(parcoursId);
      if (!parcours) return res.status(404).json({ message: "Parcours non trouvé" });
      res.status(200).json(parcours);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async updateParcour(req, res) {
    const { id } = req.params;
    try {
      const parcour = await Parcours.findById(id);
      if (!parcour) return res.status(404).json({ message: "Parcour not found" });
      const oldSpeciality = await Speciality.findById(parcour.speciality);
      const oldLevel = await LevelAndFiliere.findById(parcour.niveau);
      const isSpecialityUpdated = req.body.speciality && req.body.speciality !== parcour.speciality ? true : false;
      const isLevelUpdated = req.body.niveau && req.body.niveau !== parcour.niveau ? true : false;
      let newSpeciality;
      let newLevel;
      
      if(isSpecialityUpdated) {
        oldSpeciality && oldSpeciality.parcours.pull(parcour._id);
        newSpeciality = await Speciality.findById(req.body.speciality);
        if(!newSpeciality) return res.status(404).json({message:"The new Speciality not found"});
        newSpeciality.parcours.push(parcour._id);
        await oldSpeciality.save();
        parcour.speciality = newSpeciality._id;
        await newSpeciality.save();
        parcour.name = `${oldLevel.name}- ${newSpeciality.name}`
      }
      if (isLevelUpdated) {
        oldLevel && oldLevel.parcours.pull(parcour._id);
        newLevel = await LevelAndFiliere.findById(req.body.niveau);
        if (!newLevel) return res.status(404).json({ message: "The new level is not found" });
        newLevel.parcours.push(parcour._id);
        await oldLevel.save();
        parcour.niveau = newLevel._id;
        await newLevel.save();
      }
      if(isSpecialityUpdated && isLevelUpdated) {
        parcour.name = `${newLevel.name}- ${newSpeciality.name}`
      } else if(isSpecialityUpdated && !isLevelUpdated) {
        parcour.name = `${oldLevel.name}- ${newSpeciality.name}`
      } else if(!isSpecialityUpdated && isLevelUpdated) {
        parcour.name = `${newLevel.name}- ${oldSpeciality.name}`
      }
      await parcour.save();
      res.status(200).json(parcour);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async deleteParcour(req, res) {
    const { id } = req.params;
    try {
      const parcour = await Parcours.findById(id);
      if (!parcour) return res.status(404).json({ message: "Pacour not found" });
      const config = await UniversityScholarityConfig.findById(parcour.scholarityConfigId);
      config && config.parcours.pull(parcour._id);
      config && await config.save();
      await parcour.deleteOne();
      res.status(200).json({ message: "Parcour deleted" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
}
