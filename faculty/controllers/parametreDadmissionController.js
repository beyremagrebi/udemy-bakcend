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
      const otherParametreDadmissionNames = (await ParametreDadmission.find({ scholarityConfigId,type: parametreDadmissions.map((t) => t.type) })).map((pm) => pm.name);
      const parametreDadmissionsToInsert = [];
      for (const pd of parametreDadmissions) {
        const isDublicated = comparerSansEspacesEtCases(pd.name, otherParametreDadmissionNames);
        if (isDublicated) {
          return res.status(400).json({ message: `Le nom "${pd.name}" existe dejà, merci de saisir un autre nom !` })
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
    // Validate the request body for required fields, such as name
    if (req.body.name === "") {
      return res.status(400).json({ message: "Name is required" });
    }

    // Find the existing parameter by ID
    const parametre = await ParametreDadmission.findById(id);
    if (!parametre) {
      return res.status(404).json({ message: "Parametre not found" });
    }

    // Check if the parameter's scholarityConfigId is valid
    const config = await UniversityScholarityConfig.findById(parametre.scholarityConfigId);
    if (!config) {
      return res.status(404).json({ message: "ScholarityConfig not found" });
    }

    // Check for duplicate names within the same scholarityConfigId
    const otherParametres = await ParametreDadmission.find({ scholarityConfigId: parametre.scholarityConfigId,type: req.body.type });
    const isDuplicateName = comparerSansEspacesEtCases(req.body.name, otherParametres.map((p) => {
      if (p._id.toString() !== id) {
        return p.name;
      }
    }));

    // If the name already exists, return an error
    if (isDuplicateName) {
      return res.status(400).json({ message: `Le nom "${req.body.name}" existe déjà, merci de saisir un autre nom !` });
    }

    // Update fields as necessary
    parametre.name = req.body.name || parametre.name;
    parametre.type = req.body.type || parametre.type;
    parametre.max = req.body.max || parametre.max;
    parametre.min = req.body.min || parametre.min;

    // Save the updated parameter
    await parametre.save();

    // Return the updated parameter object
    return res.status(200).json({ message: "Paramètre d'admission updated successfully", parametre });
  } catch (error) {
    console.error("Update Error: ", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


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
