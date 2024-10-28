const { UniversityScholarityConfig } = require('../../global/models/ScholarityConfig.js');
const Domaine = require('../models/Domaine.js');
const Department = require('../models/Departement.js');
const { comparerSansEspacesEtCases } = require('../../utils/nameCheck.js');



module.exports = {

  async createDomaine(req, res) {
    const domaines = req.body;
    try {
      const user = req.user;
      let scholarityConfigId;

      if (user) { // todo check for the role
        if (!req.query.scholarityConfigId) {
          return res.status(400).json({ message: 'scholarityConfigId is required' });
        }
        scholarityConfigId = req.query.scholarityConfigId;
        //check if req.body is an array and not empty
        if (!Array.isArray(domaines) || domaines.length === 0) {
          return res.status(400).json({ message: 'Veuillez inserer au moins un domaine' });
        }
        const existingDomainName = new Set(
          (await Domaine.find({ scholarityConfigId })).map((domaine) => domaine.name.toUpperCase())
        );
        const otherDomainesNames = (await Domaine.find({ scholarityConfigId })).map((domaine) => domaine.name);

        const domainesToInsert = [];
        for (const domaine of domaines) {
          const isDublicated = comparerSansEspacesEtCases(domaine.name, otherDomainesNames)
          if (isDublicated) return res.status(400).json({ message: `Le nom du domaine "${domaine.name}" existe dejà, merci de saisir un autre nom !` });

          const newDomaine = new Domaine({
            name: domaine.name,
            scholarityConfigId: scholarityConfigId,
          });

          domainesToInsert.push(newDomaine);
          existingDomainName.add(domaine.name);
        }
        // Insert domaines into the database
        const savedDomaines = await Domaine.insertMany(domainesToInsert);
        //find the scholarityConfig
        const config = await UniversityScholarityConfig.findById(req.query.scholarityConfigId);
        console.log(config);
        //update the scholarityConfig
        config.domaines.push(...savedDomaines.map((domaine) => domaine._id));
        await config.save();
        return res.status(200).json({ message: 'Domaines ajoutés avec succès', savedDomaines });

      } else {
        return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
      }

    } catch (error) {
      console.log(error);
      res.status(500).json(error.message);
    }
  },

  async getOneDomain(req, res) {
    const { domaineId } = req.params;
    try {
      // Retrieve the domain with the specified ID
      const domaine = await Domaine.findById(domaineId);
      if (!domaine) return res.status(404).json({ message: 'Domaine non trouvé' });
      // Return the domain as a JSON response with a status code of 200
      res.status(200).json(domaine);
    } catch (error) {
      console.log(error);

      // Return an error message as a JSON response with a status code of 500
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  async getAllDomain(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      // Retrieve all domaines with the specified facility ID
      const domaines = await Domaine.find({ scholarityConfigId }).populate('departements');

      // Return the domaines as a JSON response with a status code of 200
      res.status(200).json(domaines);
    } catch (error) {
      console.log(error);

      // Return an error message as a JSON response with a status code of 500
      res.status(500).json({ message: 'Internal server error' });
    }
  },
  async  getAllDomainPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { page, limit } = req.pagination;
  
    try {
      const domaines = await Domaine.find({ scholarityConfigId })
        .populate('departements')
        .skip((page - 1) * limit)
        .limit(limit);
  
      // Get total count for pagination info
      const totalDomaines = await Domaine.countDocuments({ scholarityConfigId });
  
      res.status(200).json({
        data: domaines,
        totalPages: Math.ceil(totalDomaines / limit),
        currentPage: page,
      });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },
  async getDomainDepartmentsPagination(req, res) {
    const { domainId } = req.params;
    const { page, limit } = req.pagination; // Assuming req.pagination contains page and limit

    try {
      // Retrieve the domain with the specified ID
      const domaine = await Domaine.findById(domainId);
      if (!domaine) {
        return res.status(404).json({ message: 'Domaine not found' });
      }

      // Fetch departments for the domain with pagination
      const departments = await Department.find({ domaine: domaine._id })
      .populate('domaine')
        .skip((page - 1) * limit)
        .limit(limit);

      // Get total count of departments for pagination info
      const totalDepartments = await Department.countDocuments({ domaine: domaine._id });

      res.status(200).json({
        data: departments,
        totalPages: Math.ceil(totalDepartments / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal server error' });
    }
  },

  async updateDomain(req, res) {
    const { id } = req.params;

    try {
      // Check if the name is empty
      if (req.body.name === "") {
        return res.status(400).json({ message: "Name is required" });
      }
      const domaine = await Domaine.findById(id);
      if (!domaine) {
        return res.status(404).json({ message: "Domaine not found" });
      }
      //if the domaine scholarityConfigId is not present in one of the user.ownedfacilities return an error
      const config = await UniversityScholarityConfig.findById(domaine.scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: "ScholarityConfig not found" });
      }
      // find the others domaines in the same config
      const otherDomaines = await Domaine.find({ scholarityConfigId: domaine.scholarityConfigId });
      const isDublicateDomaineNames = comparerSansEspacesEtCases(req.body.name, otherDomaines.map((d) => {
        if (d._id.toString() !== id) {
          return d.name;
        }
      }))
      // if the name already exists, return an error
      if (isDublicateDomaineNames) {
        return res.status(400).json({ message: `Le nom du domaine "${req.body.name}" existe dejà, merci de saisir un autre nom !` });
      }
      // update the name
      domaine.name = req.body.name || domaine.name
      await domaine.save();

      // Return the updated domain object
      return res.status(200).json({ message: "domaine updated successfully", domaine});
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },

  // Asynchronous function to delete a domaine
  async deleteDomaine(req, res) {
    // Extracting the domaineId from request parameters
    const { id } = req.params;

    try {      // Finding the domaine by its ID
      const domaine = await Domaine.findById(id);

      // If domaine is not found, return a 404 response
      if (!domaine) {
        return res.status(404).json({ message: "Domaine not found" });
      }

      // Deleting the domaine
      await domaine.deleteOne();

      // Finding the associated UniversityScholarityConfig by its ID
      const config = await UniversityScholarityConfig.findById(domaine.scholarityConfigId);

      // If config is not found, return a 404 response
      if (!config) {
        return res.status(404).json({ message: "ScholarityConfig not found" });
      }

      // Removing the domaine from the config's list of domaines
      config.domaines.pull(domaine._id);

      // Saving the updated config
      await config.save();

      // Returning a 200 success response
      res.status(200).json({ message: "Domaine deleted successfully" });
    } catch (error) {
      // Logging the error
      console.log(error);

      // Returning a 500 internal server error response
      res.status(500).json({ message: "Internal Server Error" });
    }
  }

}
