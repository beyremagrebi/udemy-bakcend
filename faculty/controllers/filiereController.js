const Filiere = require('../models/Filiere.js');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig.js');
const Formation = require('../models/Formation.js');
const Departement = require('../models/Departement.js');
const { GenerateLevelsByFiliereId } = require('./levelAndFiliereController.js');
const { comparerSansEspacesEtCases } = require('../../utils/nameCheck.js');
const LevelAndFiliere = require('../models/Niveau.js');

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

        if (user) {
            if (!req.query.scholarityConfigId) {
                return res.status(400).json({ message: 'scholarityConfigId is required' });
            }
            scholarityConfigId = req.query.scholarityConfigId;

            const otherFilieres = (await Filiere.find({ scholarityConfigId })).map((filiere) => filiere.name);

            const filieresToInsert = [];
            for (const filiere of filieres) {
                const formation = await Formation.findOne({ _id: filiere.formation });
                if (!formation) {
                    return res.status(400).json({ message: `La formation n'existe pas` });
                }
                const isDuplicated = comparerSansEspacesEtCases(`${formation.name} en ${filiere.mention}`, otherFilieres);
                if (isDuplicated) {
                    return res.status(400).json({ message: `Le nom de la filière "${formation.name} en ${filiere.mention}" existe déjà, merci de saisir un autre nom !` });
                }
                formationsToUpadate.push(formation);

                const departement = await Departement.findById(filiere.departement);
                if (!departement) {
                    return res.status(400).json({ message: `Le département n'existe pas` });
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

            // Update the formation and departement
            await Promise.all(formationsToUpadate.map(async (formation) => {
              // Check if the formation exists
              const existingFormation = await Formation.findById(formation._id);
              if (!existingFormation) {
                  // Handle the case where the formation doesn't exist
                  console.error(`Formation with ID ${formation._id} not found.`);
                  return; // Skip the update operation
              }
          
              const formationFilieres = savedFilieres.filter(filiere => filiere.formation.equals(formation._id));
          
              // Create a set to store unique filiere IDs
              const uniqueFiliereIds = new Set(existingFormation.filieres);
          
              // Add new filieres to the set
              formationFilieres.forEach(filiere => {
                  if (!uniqueFiliereIds.has(filiere._id)) {
                      uniqueFiliereIds.add(filiere._id);
                  }
              });
          
              // Convert the set back to an array
              existingFormation.filieres = Array.from(uniqueFiliereIds);
          
              // Save the updated formation
              try {
                  await existingFormation.save();
                  console.log(`Formation ${existingFormation.name} updated successfully.`);
              } catch (error) {
                  console.error(`Error updating formation ${existingFormation.name}: ${error.message}`);
              }
          }));
          

            await Promise.all(departementsToUpadate.map(async (departement) => {
              // Check if the department exists
              const existingDepartement = await Departement.findById(departement._id);
              if (!existingDepartement) {
                  // Handle the case where the department doesn't exist
                  console.error(`Department with ID ${departement._id} not found.`);
                  return; // Skip the update operation
              }
          
              const departementFilieres = savedFilieres.filter(filiere => filiere.departement.equals(departement._id));
          
              // Create a set to store unique filiere IDs
              const uniqueFiliereIds = new Set(existingDepartement.filieres);
          
              // Add new filieres to the set
              departementFilieres.forEach(filiere => {
                  if (!uniqueFiliereIds.has(filiere._id)) {
                      uniqueFiliereIds.add(filiere._id);
                  }
              });
          
              // Convert the set back to an array
              existingDepartement.filieres = Array.from(uniqueFiliereIds);
          
              // Save the updated department
              try {
                  await existingDepartement.save();
                  console.log(`Department ${existingDepartement.name} updated successfully.`);
              } catch (error) {
                  console.error(`Error updating department ${existingDepartement.name}: ${error.message}`);
              }
          }));
          
          

            // Generate levels for each filiere
            await Promise.all(savedFilieres.map(async (filiere) => {
                const levels = await GenerateLevelsByFiliereId(filiere._id);
                filiere.niveaux.push(...levels.map((level) => level._id));
                await filiere.save();
                savedLevels = levels;
            }));

            // Update the scholarityConfig
            const config = await UniversityScholarityConfig.findById(scholarityConfigId);
            config.filieres.push(...savedFilieres.map((filiere) => filiere._id));
            await config.save();

            res.status(200).json({ message: 'Filieres ajoutés avec succès', savedFilieres, savedLevels });
        } else {
            return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
        }
    } catch (error) {
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
}
,
async getAllFiliere(req, res) {
  const { scholarityConfigId } = req.params;
  try {
    const filieres = await Filiere.find({ scholarityConfigId }).populate('departement formation').populate({
      path: "niveaux",
      populate: [{ path: "parcours",populate:[{path:"classes"}] }]
    });
    res.status(200).json(filieres);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
},
async getAllFilierePagination(req, res) {
  const { scholarityConfigId } = req.params;
  const { page , limit  } = req.pagination;
  const { search, departement, nbreNiveau } = req.query;

  try {
    // Create a filter object
    let filter = { scholarityConfigId };

    let departementIds = [];

    // If there is a search term, perform a lookup for filiere names
    if (search) {
      filter.name = { $regex: search, $options: 'i' }; // Search by filiere name
    }

    // If a departement is specified, find the corresponding departement IDs
    if (departement) {
      const departements = await Departement.find({ name: { $regex: departement, $options: 'i' } });
      departementIds = departements.map(dep => dep._id);

      // Add departement filter
      filter.departement = { $in: departementIds };
    }

    // Fetch the filtered filieres with populated niveaux (for nbreNiveau calculation)
    const filieres = await Filiere.find(filter)
      .populate('departement formation')
      .populate({
        path: 'niveaux',
        populate: [{ path: 'parcours', populate: [{ path: 'classes' }] }]
      });

    // Filter by nbreNiveau (if provided)
    let filteredFilieres = filieres;
    if (nbreNiveau) {
      filteredFilieres = filieres.filter(filiere => filiere.niveaux?.length == nbreNiveau);
    }

    // Calculate the total number of filtered filieres
    const totalFilieres = filteredFilieres.length;

    // Calculate the total number of pages
    const totalPages = Math.ceil(totalFilieres / limit);

    // If the requested page exceeds the total pages, return an empty array
    if (page > totalPages) {
      return res.status(200).json({
        data: [],
        totalPages,
        currentPage: page,
      });
    }

    // Paginate the filtered filieres
    const paginatedFilieres = filteredFilieres.slice((page - 1) * limit, page * limit);

    // Send response with pagination details
    res.status(200).json({
      data: paginatedFilieres,
      totalPages,
      currentPage: page,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: 'Internal server error' });
  }
}



,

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
      if (isDublicateFiliereNames) return res.status(400).json({ message: `Le nom de la filèire "${dublicateNameString}" existe dejà, merci de saisir un autre nom !` });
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
