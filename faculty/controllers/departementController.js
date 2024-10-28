const Departement = require('../models/Departement.js');
const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig.js');
const Domaine = require('../models/Domaine.js');
const { comparerSansEspacesEtCases } = require('../../utils/nameCheck.js');

module.exports = {
  async createDepartement(req, res) {
    const departments = req.body; // Assuming the request body is an array of department objects
    try {
      const user = req.user;
      let scholarityConfigId;

      if (user) { // todo check for the role
        if (!req.query.scholarityConfigId) {
          return res.status(400).json({ message: 'scholarityConfigId is required' });
        }
        scholarityConfigId = req.query.scholarityConfigId;
        const existingDepatementName = new Set(
          (await Departement.find({ scholarityConfigId })).map((departement) => departement.name.toLowerCase())
        );
        const otherDepartementNames = (await Departement.find({ scholarityConfigId })).map((departement) => departement.name);

        const departementsToInsert = [];
        for (const departement of departments) {
          const isDublicated = comparerSansEspacesEtCases(departement.name, otherDepartementNames);
          if (isDublicated) {
            return res.status(400).json({ message: `Le nom du departement "${departement.name}" existe dejà, merci de saisir un autre nom !` });
          }

          const newDepartement = new Departement({
            name: departement.name,
            domaine: departement.domaine,
            scholarityConfigId: scholarityConfigId,
          });
          //update the domaine
          const domaine = await Domaine.findOne({ _id: departement.domaine });
          if (!domaine) {
            return res.status(400).json({ message: `Le domaine n'existe pas` });
          }
          domaine.departements.push(newDepartement._id);
          await domaine.save();

          departementsToInsert.push(newDepartement);
          existingDepatementName.add(departement.name);
        }
        // Insert departements into the database
        const savedDepartements = await Departement.insertMany(departementsToInsert);

        //update the domaine

        //update the scholarityConfig
        const config = await UniversityScholarityConfig.findById(scholarityConfigId);
        config.departements.push(...savedDepartements.map(departement => departement._id));
        await config.save();
        return res.status(200).json({ message: 'Departements ajoutés avec succès', savedDepartements });

      } else {
        return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
      }


    } catch (error) {
      res.status(500).json({ message: "Internal server error", error: error.message });
    }

  },

  async getOneDepartement(req, res) {
    try {
      const { departementId } = req.params;
      const departement = await Departement.findById(departementId);
      if (!departement) return res.status(404).json({ message: "Departement non trouvé" });
      res.status(200).json(departement);
    } catch (error) {
      res.status(500).json({ message: "Internal server error", error: error.message });

    }
  },

  async getAllDepartement(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      // Retrieve all departements with the specified facility ID
      const departements = await Departement.find({ scholarityConfigId: scholarityConfigId }).populate("domaine").populate("filieres");

      // Return the departements as a JSON response with a status code of 200
      res.status(200).json(departements);
    } catch (error) {
      console.log(error);
      // Return an error message as a JSON response with a status code of 500
      res.status(500).json({ message: 'Internal server error' });
    }
  },
  async getAllDepartementPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { page, limit, domaine, departement } = req.query; // Get filters from request
  
    const filter = { scholarityConfigId };
    if (domaine) {
      filter.domaine = domaine;
    }
    if (departement) {
      filter.name = { $regex: departement, $options: 'i' }; 
    }
  
    try {
      const departements = await Departement.find(filter)
        .populate('domaine')
        .populate('filieres')
        .skip((page - 1) * limit)
        .limit(limit);
  
      const totalDepartements = await Departement.countDocuments(filter);
  
      res.status(200).json({
        data: departements,
        totalPages: Math.ceil(totalDepartements / limit),
        currentPage: page,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },
  async UpdateDepartement(req, res) {
    const { id } = req.params;
    try {
      const departement = await Departement.findById(id);
      if (!departement) {
        return res.status(404).json({ message: "Departement not found" });
      }
      //if the domaine scholarityConfigId is not present in one of the user.ownedfacilities return an error
      const config = await UniversityScholarityConfig.findById(departement.scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: "ScholarityConfig not found" });
      }
      if (req.body.name === "") return res.status(400).json({ message: "Name is required" });
      const otherDepartements = await Departement.find({ scholarityConfigId: departement.scholarityConfigId });
      const isDublicateDepartementNames = comparerSansEspacesEtCases(req.body.name, otherDepartements.map((d) => {
        if (d._id.toString() !== id) {
          return d.name;
        }
      }));
      if(isDublicateDepartementNames) {
        return res.status(400).json({ message: `Le nom du departement "${req.body.name}" existe dejà, merci de saisir un autre nom !` });
      }
      //if we are updating the departement domaine 
      if (req.body.domaine) {
        const domaine = await Domaine.findById(req.body.domaine);
        if (!domaine) {
          return res.status(404).json({ message: "Domaine not found" });
        }
        //remove the departement from the old domaine
        const oldDomaine = await Domaine.findById(departement.domaine);
        if (!oldDomaine) {
          return res.status(404).json({ message: "Domaine not found" });
        }
        oldDomaine.departements.pull(departement._id);
        await oldDomaine.save();
        //add the departement to the new domaine
        domaine.departements.push(departement._id);
        await domaine.save();
      }
      //update the departement  
      departement.name = req.body.name || departement.name; // if req.body.name is undefined then departement.name (failback Mechanism)
      departement.domaine = req.body.domaine || departement.domaine; // if req.body.domaine is undefined then departement.domaine (failback Mechanism)
      await departement.save();

      res.status(200).json({ message: "Departement updated successfully", departement });
    } catch (error) {
      console.log(error);
      return res.status(500).json({ message: "Internal server error" });
    }
  },
  // Asynchronous function to delete a department
  async deleteDepartement(req, res) {
    // Extracting the departmentId from request parameters
    const { id } = req.params;

    try {
      // Finding the department by its ID
      const departement = await Departement.findById(id);

      // If department is not found, return a 404 response
      if (!departement) {
        return res.status(404).json({ message: "Department not found" });
      }

      // Finding the associated UniversityScholarityConfig by its ID
      const config = await UniversityScholarityConfig.findById(departement.scholarityConfigId);

      // If config is not found, return a 404 response
      if (!config) {
        return res.status(404).json({ message: "ScholarityConfig not found" });
      }

      // Removing the department from the config's list of departments
      config.departements.pull(departement._id);

      // Saving the updated config
      await config.save();

      // Deleting the department
      await departement.deleteOne();

      // Returning a 200 success response
      return res.status(200).json({ message: "Department deleted successfully" });
    } catch (error) {
      // Logging the error
      console.log(error);

      // Returning a 500 internal server error response
      return res.status(500).json({ message: "Internal server error" });
    }
  }

}
