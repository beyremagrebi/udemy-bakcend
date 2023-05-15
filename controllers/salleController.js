// const classeModel = require("../models/ClasseExample");
const Salle = require("../models/Salle");
const Departement = require("../models/Departement");
const ErrorHandler = require("../utils/ErrorHandler");

// create salle
exports.createSalle = async (req, res, next) => {
  const { name, type, departement } = req.body;

  try {
    const departmentExist = await Departement.findById(departement);
    if (!departmentExist) {
      return next(
        new ErrorHandler("The specified enterprise does not exist", 404)
      );
    }
    const salle = new Salle({
      name,
      type,
      departement: departement,
    });
    const savedSalle = await salle.save();
    const salleId = savedSalle._id;
    const updateDepartement = await Departement.findByIdAndUpdate(
      departmentExist,
      { $push: { salles: salleId } },
      { new: true }
    );
    res.status(201).json(savedSalle);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

// read all salles

exports.getAllSalles = async (req, res, next) => {
  try {
    const salles = await Salle.find({});
    res.status(200).json(salles);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

// read one Salle

exports.getOneSalle = async (req, res, next) => {
  const { id } = req.params;
  try {
    const salle = await Salle.findById(id);
    salle
      ? res.status(200).json(salle)
      : res.status(404).json({ message: "there is no salle with this id" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

// update Salle

exports.updateSalle = async (req, res, next) => {
  const { id } = req.params;
  try {
    const updateSale = await Salle.findByIdAndUpdate(
      id,
      {
        $set: req.body,
      },
      { new: true }
    );
    updateSale
      ? res
          .status(200)
          .json({ message: "sale is updated successfully", data: updateSale })
      : res.status(404).json({ message: "there is no salle with this id" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

// delete salle

exports.deleteSalle = async (req, res, next) => {
  const { id, departementId } = req.params;
  try {
    const salle = await Salle.findById(id);
    if (!salle) {
      return res.status(404).json({ message: "Salle not found" });
    }

    // Delete the salle
    await salle.deleteOne();

    // Update the departement
    const departement = await Departement.findByIdAndUpdate(
      departementId,
      { $pull: { salles: id } },
      { new: true }
    );
    if (!departement) {
      return res.status(404).json({ message: "Departement not found" });
    }

    res.status(200).json({ message: "Salle is deleted" });
  } catch (error) {
    console.error(error);
    return next(new ErrorHandler("Internal server error", 500));
  }
};
