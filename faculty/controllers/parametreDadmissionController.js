const { UniversityScholarityConfig } = require("../../global/models/ScholarityConfig");
const { comparerSansEspacesEtCases } = require("../../utils/nameCheck");
const ParametreDadmission = require("../models/ParametreDadmission");

exports.addParametreDadmission = async (req, res) => {
  try {
    const user = req.user;
    const parametreDadmissions = req.body;
    let scholarityConfigId;
    if (user) {
      if (!req.query.scholarityConfigId) {
        return res.status(400).json({ message: 'scholarityConfigId is required' });
      }
      scholarityConfigId = req.query.scholarityConfigId;
      const otherParametreDadmissionNames = (await ParametreDadmission.find({ scholarityConfigId })).map((pm) => pm.name);

      const parametreDadmissionsToInsert = [];
      for (const pd of parametreDadmissions) {
        const isDublicated = comparerSansEspacesEtCases(pd.name, otherParametreDadmissionNames);
        if (isDublicated) {
          return res.status(400).json({ message: `Le nom du parametre dadmission "${pd.name}" existe dejà, merci de saisir un autre nom !` })
        }
        const newParametreDadmission = new ParametreDadmission({
          scholarityConfigId,
          name: pd.name,
          type: pd.type,
          max: pd.max,
          min: pd.min
        });
        parametreDadmissionsToInsert.push(newParametreDadmission);
      }

      const savedParametre = await ParametreDadmission.insertMany(parametreDadmissionsToInsert);
      const config = await UniversityScholarityConfig.findById(scholarityConfigId);
      config.parametreDadmission.push(...savedParametre.map(sp => sp._id));
      await config.save();
      res.status(201).json({ message: "Parametre Dadmission added successfully" });
    } else {
      return res.status(400).json({ message: 'Vous n\'êtes pas autorisé à effectuer cette action' });
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getAllParametreDadmission = async (req, res) => {
  const { scholarityConfigId } = req.params;
  try {
    const allParametreDadmission = await ParametreDadmission.find({ scholarityConfigId });
    res.status(200).json(allParametreDadmission);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.getAllParametreDadmissionWithType = async (req, res) => {
  const { scholarityConfigId } = req.params;
  const { type } = req.query;
  try {
    const allParametreDadmission = await ParametreDadmission.find({ scholarityConfigId });

    // Correctly filtering the parameters based on the type
    const filteredParametreDadmission = allParametreDadmission.filter((par) => par.type === type);

    // Sending the filtered results in the response
    res.status(200).json(filteredParametreDadmission);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


exports.getOneParametreDadmission = async (req, res) => {
  const { id } = req.params;
  try {
    const parametre = await ParametreDadmission.findById(id);
    if (!parametre) return res.status(404).json({ message: "Parametre not found" });
    res.status(200).json(parametre);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.updateParametreDadmission = async (req, res) => {
  const { id } = req.params;
  try {
    const parametre = await ParametreDadmission.findByIdAndUpdate(id, { $set: req.body }, { new: true });
    if (!parametre) return res.status(404).json({ message: "Parametre not found" });
    res.status(200).json({ message: "Parametre dadmission updated successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}

exports.deleteParametreDadmission = async (req, res) => {
  const { id } = req.params;
  try {
    const parametreDadmission = await ParametreDadmission.findById(id);
    if (!parametreDadmission) return res.status(404).json({ message: "Parametre dadmission not found" });
    await parametreDadmission.deleteOne();
    const config = await UniversityScholarityConfig.findById(parametreDadmission.scholarityConfigId);
    if (config) {
      config.parametreDadmission.pull(parametreDadmission._id);
      await config.save();
    }
    res.status(200).json({ message: "Parametre dadmission is deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
