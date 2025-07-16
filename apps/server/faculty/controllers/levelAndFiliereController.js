const Filiere = require('../models/Filiere.js');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig.js');
const Formation = require('../models/Formation.js');
const Departement = require('../models/Departement.js');
const LevelAndFiliere = require('../models/Niveau.js');
const SousPeriode = require('../models/SousPeriode.js');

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
      }).populate("parcours").populate("sousPeriodes");
      res.status(200).json(levels);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getAllLevelsAndClasses(req, res) {
    const { scholarityConfigId } = req.params;
    const { search, parcourId } = req.query; 
    try {
      const query = { scholarityConfigId };
      if (search) {
        query.name = { $regex: search, $options: 'i' }; // Case-insensitive search
      }
      
      const levels = await LevelAndFiliere.find(query).populate({
        path: "parcours",
        populate: {
          path: "classes",
          populate: {
            path: "students", // Ensure `students` is populated if not already populated in the schema
            select: "_id firstName lastName", // Select only necessary fields
          },
        },
      });
      // Transform the data into the desired structure
      let response = levels?.map((level) => ({
        _id: level._id,
        name: level.name,
        classes: level?.parcours?.flatMap((parcours) =>
          parcours.classes.map((classe) => ({
            _id: classe._id,
            name: classe.name,

            resultat:classe?.resultat,
            levelId: level._id,
            parcour: { _id: parcours._id },
            students: classe?.students?.map((student) => ({
              _id: student._id,
              firstName: student.firstName,
              lastName: student.lastName,
            })),
          }))
        ),
      }));
      // Apply parcourId filter if provided
      if (parcourId) {
        response = response.map(level => ({
          ...level,
          classes: level.classes.filter(classe => 
            classe.parcour._id.toString() === parcourId
          )
        })).filter(level => level.classes.length > 0);
      }
      res.status(200).json(response);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getAllLevelsAndClassesByPeriode(req, res) {
    const { scholarityConfigId } = req.params;
    const { periode } = req.query; // Récupérer la période depuis la requête
  
    try {
      const levels = await LevelAndFiliere.find({ scholarityConfigId }).populate({
        path: "parcours",
        populate: {
          path: "classes",
          match: periode ? { periode } : {}, // Filtrer par période si elle est fournie
          populate: {
            path: "students",
            select: "_id firstName lastName",
          },
        },
      });
  
      // Transformer les données dans la structure souhaitée
      const response = levels?.map((level) => ({
        _id: level._id,
        name: level.name,
        classes: level?.parcours?.flatMap((parcours) =>
          parcours.classes.map((classe) => ({
            _id: classe._id,
            name: classe.name,
            resultat: classe?.resultat,
            levelId: level._id,
            parcour: { _id: parcours._id },
            students: classe?.students?.map((student) => ({
              _id: student._id,
              firstName: student.firstName,
              lastName: student.lastName,
            })),
          }))
        ),
      }));
  
      res.status(200).json(response);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
    
  async getAllLevelsPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { domaineId, departementId, name, sousPeriodeId } = req.query;
    const { page, limit } = req.pagination; // Destructure page and limit from req.pagination

    try {
      const filters = { scholarityConfigId };
      if (sousPeriodeId) filters.sousPeriodes = sousPeriodeId;
      if (name) filters.name = { $regex: name, $options: 'i' };
      let departmentIds = [];
      if (departementId || domaineId) {

        if (departementId) {
          departmentIds.push(departementId);
        }

        if (domaineId) {
          const departments = await Departement.find({ domaine: domaineId });
          departmentIds = departments.map(dept => dept._id); // Extract department IDs
        }
        // Step 2: Find all filieres that belong to the departments found
        const filieres = await Filiere.find({ departement: { $in: departmentIds } });
        const niveaux = [];

        // Accumulate all niveau IDs from each filiere
        const allNiveauIds = filieres.reduce((acc, filiere) => {
          return acc.concat(filiere.niveaux);
        }, []);

        // Create the filter with the combined _id array and any additional conditions
        const combinedFilters = {
          ...filters,
          _id: { $in: allNiveauIds }
        };

        // Execute a single query with combined filters
        const filiereNiveaux = await LevelAndFiliere.find(combinedFilters)
          .populate({
            path: 'filiere',
            populate: [
              { path: 'departement', populate: [{ path: 'domaine' }] }
            ]
          })
          .populate('parcours')
          .populate('sousPeriodes');

        // Push all results to niveaux array
        niveaux.push(...filiereNiveaux);

        const uniqueNiveaux = [...new Set(niveaux)]; // Remove duplicates
        const totalLevels = uniqueNiveaux.length;
        // Pagination logic
        const startIndex = (page - 1) * limit;
        const endIndex = page * limit;
        const paginatedLevels = uniqueNiveaux.slice(startIndex, endIndex);

        return res.status(200).json({
          data: paginatedLevels,
          totalPages: Math.ceil(totalLevels / limit),
          currentPage: page,
        });

      }
      else {
        // Query levels with pagination and populate filiere, departement, domaine, parcours, and sousPeriodes
        const levels = await LevelAndFiliere.find(filters)
          .populate({
            path: 'filiere',
            populate: [
              { path: 'departement', populate: [{ path: 'domaine' }] }
            ]
          })
          .populate('parcours')
          .populate('sousPeriodes')
          .skip((page - 1) * limit)
          .limit(limit);


        const totalLevels = await LevelAndFiliere.countDocuments(filters);

        res.status(200).json({
          data: levels,
          totalPages: Math.ceil(totalLevels / limit),
          currentPage: page,
        });
      }
    } catch (error) {
      console.error(error); // Log error to console
      res.status(500).json({ message: "Internal Server Error" }); // Respond with internal server error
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

      if (!filiere) {
        console.error("Filiere not found");
        return null;
      }

      const config = await UniversityScholarityConfig.findById(filiere.scholarityConfigId);

      if (!config) {
        console.error("ScholarityConfig not found");
        return null;
      }

      const existingLevelAndFiliereName = new Set(
        (await LevelAndFiliere.find({ scholarityConfigId: config._id })).map((levelAndFiliere) => levelAndFiliere.name.toLowerCase())
      );

      const formation = await Formation.findOne({ _id: filiere.formation });

      if (!formation) {
        console.error("Formation not found");
        return null;
      }

      let numberOfSousPeriodes = 0;
      if (formation.type === "semestre") {
        numberOfSousPeriodes = 2;
      } else if (formation.type === "trimestre") {
        numberOfSousPeriodes = 3;
      } else {
        console.error("Invalid formation type");
        return null;
      }

      const sousPeriodes = await SousPeriode.find({ type: formation.type, scholarityConfigId: config._id }).limit(numberOfSousPeriodes * formation.nbrNiveaux);

      let sousPeriodesIndex = 0;
      for (let i = 1; i <= formation.nbrNiveaux; i++) {
        const newLevelAndFiliere = new LevelAndFiliere({
          name: `${i === 1 ? `${i}ère` : `${i}ème`} ${filiere.name}`,
          filiere: filiere._id,
          level: i,
          sousPeriodes: sousPeriodes.slice(sousPeriodesIndex, sousPeriodesIndex + numberOfSousPeriodes).map(sousPeriode => sousPeriode._id), // Assign appropriate number of sous periodes to each LevelAndFiliere
          scholarityConfigId: config._id,
        });

        sousPeriodesIndex += numberOfSousPeriodes;

        levelAndFilieresToInsert.push(newLevelAndFiliere);
        existingLevelAndFiliereName.add(newLevelAndFiliere.name);
      }

      const savedLevelAndFilieres = await LevelAndFiliere.insertMany(levelAndFilieresToInsert);

      // Update scholarityConfig with newly generated levels
      config.niveaux.push(...savedLevelAndFilieres.map(level => level._id));
      await config.save();

      return savedLevelAndFilieres;
    } catch (error) {
      console.error("Error in GenerateLevelsByFiliereId:", error);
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

  async updateLevelWithSousPeriodes(req, res) {
    const { levelId } = req.params;
    const { sousPeriodes: newSousPeriodes } = req.body;

    try {
      // Find the level by ID
      const level = await LevelAndFiliere.findById(levelId);
      if (!level) {
        return res.status(404).json({ message: "Level not found" });
      }

      // Extract the old and new sousPeriodes
      const oldSousPeriodes = level.sousPeriodes.map(String); // Convert to string for comparison
      const addedSousPeriodes = newSousPeriodes.filter(sousPeriode => !oldSousPeriodes.includes(String(sousPeriode)));
      const removedSousPeriodes = level.sousPeriodes.filter(sousPeriode => !newSousPeriodes.includes(sousPeriode));

      // Update level's sousPeriodes
      level.sousPeriodes = newSousPeriodes;

      // Save the updated level
      await level.save();

      // Add level to niveaux of added sousPeriodes
      await SousPeriode.updateMany({ _id: { $in: addedSousPeriodes } }, { $addToSet: { niveaux: level._id } });

      // Remove level from niveaux of removed sousPeriodes
      await SousPeriode.updateMany({ _id: { $in: removedSousPeriodes } }, { $pull: { niveaux: level._id } });

      return res.status(200).json({ message: "Level updated successfully", level });
    } catch (error) {
      console.error(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },



};
