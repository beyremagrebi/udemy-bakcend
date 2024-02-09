const { UniversityScholarityConfig } = require("../../../models/scholarity/ScholarityConfig");
const Parcours = require("../../../models/scholarity/faculty/Parcours");
const SousPeriode = require("../../../models/scholarity/faculty/SousPeriode");
const _Module = require("../../../models/scholarity/faculty/_Module");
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

    try {
      let scholarityConfigId;

      // Check if scholarityConfigId is provided
      if (!req.query.scholarityConfigId) {
        return res.status(400).json({ message: "scholarityConfigId is required" });
      }

      // Extract scholarityConfigId from query params
      scholarityConfigId = req.query.scholarityConfigId;

      // Get existing module names
      const existingModuleName = new Set(
        (await _Module.find({ scholarityConfigId })).map((mod) => mod.name.toLowerCase())
      );
      const existingModuleCode = new Set(
        (await _Module.find({ scholarityConfigId })).map((mod) => mod.code.toLowerCase())
      );

      const modulesToInsert = [];

      // Iterate through provided modules
      for (const mod of modules) {
        // Check for duplicate module names
        if (existingModuleName.has(mod.name.toLowerCase())) return res.status(400).json({ message: `Le nom du module existe deja : ${mod.name}` });
        // Check for duplicate module codes
        if (existingModuleCode.has(mod.code.toLowerCase())) return res.status(400).json({ message: `Le code du module existe deja : ${mod.code}` });

        // Find associated sousPeriode
        const sousPeriode = await SousPeriode.findById(mod.sousPeriode);
        if (!sousPeriode) {
          return res.status(400).json({ message: "Sous periode does not exist" });
        }

        // Find associated parcour
        const parcour = await Parcours.findById(mod.parcour);
        if (!parcour) {
          return res.status(404).json({ message: "Parcour not found" });
        }

        // Create new module instance
        const newModule = new _Module({ ...mod, parcour: parcour._id, sousPeriode: sousPeriode._id, scholarityConfigId: scholarityConfigId });

        // Update associations and save changes
        sousPeriode.modules.push(newModule._id);
        await sousPeriode.save();
        parcour.modules.push(newModule._id);
        await parcour.save();
        modulesToInsert.push(newModule);
        existingModuleName.add(mod.name);
        existingModuleCode.add(mod.code);
      }

      // Find and update associated university scholarity config
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) {
        return res.status(404).json({ message: "Scholarity config is not found" });
      }

      const savedModules = await _Module.insertMany(modulesToInsert);
      config.modules.push(...savedModules.map(mod => mod._id));
      await config.save();

      // Respond with success message and saved modules
      res.status(201).json({ message: "Moudules ajoutés avec succés", savedModules });
    } catch (error) {
      console.log(error);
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

      if (req.body.name && req.body.name === "") return res.status(400).json({ message: "the name is required" });
      if (req.body.code && req.body.code === "") return res.status(400).json({ message: "The code is required" });

      const allModules = await _Module.find({ scholarityConfigId: _module.scholarityConfigId });

      let duplicateNameFound = false;
      let dublicateCodeFound = false;
      // Check for duplicate module names
      allModules.forEach((mod) => {
        if (mod.name.toUpperCase() === req.body.name.toUpperCase() && mod._id.toString() !== id) duplicateNameFound = true;
      });
      // Check for duplicate module code
      allModules.forEach((mod) => {
        if (mod.code.toUpperCase() === req.body.code.toUpperCase() && mod._id.toString() !== id) dublicateCodeFound = true;
      });
      if (duplicateNameFound) return res.status(400).json({ message: `Le nom de le module existant : ${req.body.name}` });
      if (dublicateCodeFound) return res.status(400).json({ message: `Le code de module est deja etulise : ${req.body.code}` });

      // Update module name
      _module.name = req.body.name;
      _module.code = req.body.code;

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
          return res.status(404).json({ message: "New sous periode is not found" });
        }

        newSp.modules.push(_module._id);
        _module.sousPeriode = req.body.sousPeriode;
        oldSp && oldSp.save();
        await newSp.save();
      }

      // Save updated module
      await _module.save();

      // Respond with success message and updated module
      res.status(200).json({ message: "Module is updated successfully", _module });
    } catch (error) {
      console.log(error);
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
      await parcour.save();
      sousPeriod && sousPeriod.modules.pull(id)
      await sousPeriod.save();
      config && config.modules.pull(id)
      await config.save();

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
