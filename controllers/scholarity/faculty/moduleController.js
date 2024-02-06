const { UniversityScholarityConfig } = require("../../../models/scholarity/ScholarityConfig");
const Parcours = require("../../../models/scholarity/faculty/Parcours");
const SousPeriode = require("../../../models/scholarity/faculty/SousPeriode");
const _Module = require("../../../models/scholarity/faculty/_Module");

module.exports = {
  async createModule(req, res) {
    const modules = req.body;
    try {
      let scholarityConfigId;
      if (!req.query.scholarityConfigId) return res.status(400).json({ message: "scholarityConfigId is required" });
      scholarityConfigId = req.query.scholarityConfigId;
      const existingModuleName = new Set(
        (await _Module.find({ scholarityConfigId })).map((mod) => mod.name.toLowerCase())
      );
      const modulesToInsert = [];
      for (const mod of modules) {
        if (existingModuleName.has(mod.name.toLowerCase())) return res.status(400).json({ message: `Le nom du module existe deja : ${mod.name}` });
        const sousPeriode = await SousPeriode.findById(mod.sousPeriode);
        if (!sousPeriode) return res.status(400).json({ message: "Sous periode does not exist" });
        const parcour = await Parcours.findById(mod.parcour);
        if (!parcour) return res.status(404).json({ message: "Parcour not found" });
        const newModule = new _Module({
          ...mod,
          parcour: parcour._id,
          sousPeriode: sousPeriode._id
        });
        sousPeriode.modules.push(newModule._id);
        await sousPeriode.save();
        parcour.modules.push(newModule._id);
        await parcour.save();
        modulesToInsert.push(newModule);
        existingModuleName.add(mod.name);
      }
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      if (!config) return res.status(404).json({ message: "Scholarity config is not found" });
      const savedModules = await _Module.insertMany(modulesToInsert);
      config.modules.push(...savedModules.map(mod => mod._id));
      await config.save();
      res.status(201).json({ message: "Moudules ajoutés avec succés", savedModules });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Internal Server Error" });
    }
  }
}
