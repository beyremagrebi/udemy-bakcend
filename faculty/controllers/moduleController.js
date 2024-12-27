const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");
const Parcours = require("../models/Parcours");
const SousPeriode = require("../models/SousPeriode");
const _Module = require("../models/_Module");
const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");
module.exports = {

  /**
   * Create a new module
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async createModule(req, res) {
    const modules = req.body;
      console.log(modules)
      
    try {
      // Check if scholarityConfigId is provided
      if (!req.query.scholarityConfigId) {
        return res.status(400).json({ message: "scholarityConfigId is required" });
      }
  
      // Extract scholarityConfigId from query params
      const scholarityConfigId = req.query.scholarityConfigId;
  
      // Get existing module names and codes
      const existingModules = await _Module.find({ scholarityConfigId });
      const existingModuleName = new Set(existingModules.map((mod) => mod.name.toLowerCase()));
      const existingModuleCode = new Set(existingModules.map((mod) => mod.code.toLowerCase()));
      const otherModulesCode = existingModules.map((mod) => mod.code);
  
      const modulesToInsert = [];
  
      // Iterate through provided modules
      for (const mod of modules) {
        // Check for required type field
        if (!mod.type || !['tronc-commun', 'specialite'].includes(mod.type)) {
          return res
            .status(400)
            .json({ message: `Type is required and must be either 'tronc-commun' or 'specialite' for module "${mod.name}".` });
        }
        if (mod.type === 'specialite') {
          if (!mod.speciality) {
            return res.status(400).json({
              message: `Speciality is required for the module "${mod.name}" of type 'specialite'.`,
            });
          }
        }
  
  
        // Check for duplicate module codes
        const isDuplicated = comparerSansEspacesEtCases(mod.code, otherModulesCode);
        if (isDuplicated) {
          return res
            .status(400)
            .json({ message: `Le code du module "${mod.code}" existe déjà, merci de saisir un autre code !` });
        }
  
        // Find associated sousPeriode
        const sousPeriode = await SousPeriode.findById(mod.sousPeriode);
        if (!sousPeriode) {
          return res.status(400).json({ message: `Sous periode for module "${mod.name}" does not exist.` });
        }
  
        // Find associated parcour
        const parcour = await Parcours.findById(mod.parcour);
        if (!parcour) {
          return res.status(404).json({ message: `Parcour for module "${mod.name}" not found.` });
        }
            console.log("mod",mod)
        // Create new module instance
        const newModule = new _Module({
          code: mod.code,
          name: mod.name,
          filiere: mod.filiere,
          niveau: mod.niveau,
          type: mod.type,
          parcour: parcour._id,
          sousPeriode: sousPeriode._id,
          scholarityConfigId: scholarityConfigId,
          credit:mod.credit ,
          ...(mod.type === "specialite" && mod.speciality && { speciality: mod.speciality }), // Include speciality only when type is "specialite"
        });
  
        // Update associations and save changes
        sousPeriode.modules.push(newModule._id);
        await sousPeriode.save();
        parcour.modules.push(newModule._id);
        await parcour.save();
        modulesToInsert.push(newModule);
        existingModuleName.add(mod.name.toLowerCase());
        existingModuleCode.add(mod.code.toLowerCase());
      }
  
      // Find and update associated university scholarity config
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: "Scholarity config is not found" });
      }
  
      const savedModules = await _Module.insertMany(modulesToInsert);
      config.modules.push(...savedModules.map((mod) => mod._id));
      await config.save();
  
      // Respond with success message and saved modules
      res.status(201).json({ message: "Modules ajoutés avec succès", savedModules });
    } catch (error) {
      console.log(error)
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  
  /**
   * Get all modules for a given scholarity config
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   */
  async getAllModules(req, res) {
    const { scholarityConfigId } = req.params;
    try {
      const modules = await _Module.find({ scholarityConfigId: scholarityConfigId })
        .populate("sousPeriode subjects")
        .populate({
          path: "parcour",
          populate: [{ path: "niveau" }]
        });
      // Respond with retrieved modules
      res.status(200).json(modules);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getAllModulesPagination(req, res) {
    const { scholarityConfigId } = req.params;
    const { name, sousPeriodeId, parcourId } = req.query;
    const { page, limit } = req.pagination; // Destructure page and limit from req.pagination

    try {
      const filters = { scholarityConfigId };
      if (name) filters.name = { $regex: name, $options: 'i' };
      if (sousPeriodeId) filters.sousPeriode = sousPeriodeId;
      if (parcourId) filters.parcour = parcourId;
      const modules = await _Module.find(filters)
        .populate('sousPeriode subjects')
        .populate({
          path: 'parcour',
          populate: [{ path: 'niveau' }],
        })
        .skip((page - 1) * limit)
        .limit(limit);

      // Get total count for pagination info
      const totalModules = await _Module.countDocuments(filters);

      res.status(200).json({
        data: modules,
        totalPages: Math.ceil(totalModules / limit),
        currentPage: page,
      });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Internal Server Error' });
    }
  },

  /**
   * Get one module by ID
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async getOneModule(req, res) {
    const { id } = req.params;

    try {
      const _module = await _Module.findById(id).populate("sousPeriode");
      if (!_module) {
        return res.status(404).json({ message: "Module not found" });
      }

      // Respond with retrieved module
      res.status(200).json(_module);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  async getModulesByParcour(req, res) {
    const { parcourId } = req.params;
    try {
      const parcour = await Parcours.findById(parcourId);
      if (!parcour) return res.status(404).json({ message: "Parcour not found" });
      const modules = await _Module.find({ parcour: parcourId });
      res.status(200).json(modules);
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });

    }
  },

  /**
   * Update a module
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async updateModule(req, res) {
    const { id } = req.params;
  
    try {
      const _module = await _Module.findById(id);
      if (!_module) return res.status(404).json({ message: "Module not found" });
  
      if (req.body.name && req.body.name === "") return res.status(400).json({ message: "The name is required" });
      if (req.body.code && req.body.code === "") return res.status(400).json({ message: "The code is required" });
  
      // Validate the 'type' field
      if (req.body.type) {
        const validTypes = ['tronc-commun', 'specialite'];
        if (!validTypes.includes(req.body.type)) {
          return res.status(400).json({ message: `Invalid type. Allowed values are: ${validTypes.join(", ")}` });
        }
        _module.type = req.body.type;
      }
      if (req.body.type === 'specialite' && !req.body.speciality) {
        return res
          .status(400)
          .json({ message: `Speciality is required for the module "${req.body.name}" of type 'specialite'.` });
      }

     
      const allModules = await _Module.find({ scholarityConfigId: _module.scholarityConfigId });
      const isDuplicateModuleCodes = comparerSansEspacesEtCases(req.body.code, allModules.map((mod) => {
        if (mod._id.toString() !== id) {
          return mod.code;
        }
      }));
      if (isDuplicateModuleCodes) return res.status(400).json({ message: `Le code du module "${req.body.code}" existe déjà, merci de saisir un autre code !` });
  
      // Update module name, code, and credit
      if (req.body.name) _module.name = req.body.name;
      if (req.body.code) _module.code = req.body.code;
      if (req.body.credit) _module.credit = req.body.credit;
  
      // Update associated parcour
      if (req.body.parcour && req.body.parcour !== _module.parcour) {
        const oldParcour = await Parcours.findById(_module.parcour);
        oldParcour && oldParcour.modules.pull(_module._id);
  
        const newParcour = await Parcours.findById(req.body.parcour);
        if (!newParcour) {
          return res.status(404).json({ message: "New parcour not found" });
        }
  
        newParcour.modules.push(_module._id);
        _module.parcour = req.body.parcour;
        oldParcour && await oldParcour.save();
        await newParcour.save();
      }
  
      // Update associated sousPeriode
      if (req.body.sousPeriode && req.body.sousPeriode !== _module.sousPeriode) {
        const oldSp = await SousPeriode.findById(_module.sousPeriode);
        oldSp && oldSp.modules.pull(_module._id);
  
        const newSp = await SousPeriode.findById(req.body.sousPeriode);
        if (!newSp) {
          return res.status(404).json({ message: "New sous periode not found" });
        }
  
        newSp.modules.push(_module._id);
        _module.sousPeriode = req.body.sousPeriode;
        oldSp && oldSp.save();
        await newSp.save();
      }
  
      // Save the updated module
      await _module.save();
  
      // Respond with success message and updated module
      res.status(200).json({ message: "Module updated successfully", _module });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  },
  
  /**
   * Delete a module
   * @author Med Aziz Guennichi
   * @param {object} req 
   * @param {object} res 
   * @returns 
   */
  async deleteModule(req, res) {
    const { id } = req.params;

    try {
      const _module = await _Module.findById(id);
      if (!_module) {
        return res.status(404).json({ message: "Module not found" });
      }

      // Find associated parcour, sousPeriode, and university scholarity config
      const parcour = await Parcours.findById(_module.parcour);
      const sousPeriod = await SousPeriode.findById(_module.sousPeriode);
      const config = await UniversityScholarityConfig.findById(_module.scholarityConfigId);

      // Remove module from associated collections
      parcour && parcour.modules.pull(id)
      parcour && await parcour.save();
      sousPeriod && sousPeriod.modules.pull(id)
      sousPeriod && await sousPeriod.save();
      config && config.modules.pull(id)
      config && await config.save();

      // Delete the module
      await _module.deleteOne();

      // Respond with success message
      res.status(200).json({ message: "Module suprimee avec succee" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
}
