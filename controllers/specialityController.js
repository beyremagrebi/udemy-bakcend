const Speciality = require("../models/Speciality");
const Departement = require("../models/Departement");
const Enterprise = require("../models/Enterprise");

exports.createSpeciality = async (req, res) => {
  const { name, departementId } = req.body;
  const { enterpriseId } = req.params;
  try {
    const departement = await Departement.findById(departementId);
    const enterprise = await Enterprise.findById(enterpriseId);
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    } else if (
      enterprise.type === "cresh" ||
      enterprise.type === "centreDeFormation"
    ) {
      return res.status(401).json({ message: "unauthorized" });
    } else if (
      enterprise.type === "ecolePrimaire" ||
      enterprise.type === "ecoleSecondaire"
    ) {
      const newSpeciality = new Speciality({
        name,
        enterpriseId: enterpriseId,
      });
      enterprise.speciality.push(newSpeciality._id);
      await enterprise.save();
      const savedSpeciality = await newSpeciality.save();
      return res.status(201).json(savedSpeciality);
    }
    const newSpeciality = new Speciality({
      name,
      departementId,
      enterpriseId: enterpriseId,
    });
    departement.speciality.push(newSpeciality._id);
    await departement.save();
    enterprise.speciality.push(newSpeciality._id);
    await enterprise.save();
    const savedSpeciality = await newSpeciality.save();
    res.status(201).json(savedSpeciality);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.getAllSpecialitiesWithEnterprise = async (req, res) => {
  const { enterpriseId } = req.params;
  try {
    const speciality = await Speciality.find({ enterpriseId: enterpriseId });
    speciality
      ? res.status(200).json(speciality)
      : res.status(404).json({ message: "speciality not found" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllSpecialitiesWithDepartement = async (req, res) => {
  const { departementId } = req.params;
  try {
    const speciality = await Speciality.find({ departementId: departementId });
    speciality
      ? res.status(200).json(speciality)
      : res.status(404).json({ message: "Speciality not found" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getOneSpecialitie = async (req, res) => {
  const { specialityId } = req.params;
  try {
    const speciality = await Speciality.findById(specialityId);
    speciality
      ? res.status(200).json(speciality)
      : res.status(404).json({ message: "speciality not found" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateSpecialitie = async (req, res) => {
  const { specialityId } = req.params;
  try {
    const speciality = await Speciality.findByIdAndUpdate(
      specialityId,
      {
        $set: req.body,
      },
      { new: true }
    );
    speciality
      ? res.status(200).json(speciality)
      : res.status(404).json({ message: "Speciality not found" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteSpeciality = async (req, res) => {
  const { specialityId, enterpriseId, departementId } = req.params;

  try {
    const speciality = await Speciality.findById(specialityId);
    if (!speciality) {
      return res.status(404).json({ message: "Speciality not found" });
    }
    const enterprise = await Enterprise.findById(enterpriseId);
    if (!enterprise) {
      return res.status(404).json({ message: "Enterprise not found" });
    }
    const departement = await Departement.findById(departementId);
    speciality.deleteOne();
    enterprise.speciality.pull(specialityId);
    departement ? departement.speciality.pull(specialityId) : null;
    await enterprise.save();
    await departement.save();
    res.status(200).json({ message: "Speciality deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
