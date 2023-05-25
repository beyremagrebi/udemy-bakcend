// const classeModel = require("../models/ClasseExample");
const Salle = require("../models/Salle");
const Departement = require("../models/Departement");
const ErrorHandler = require("../utils/ErrorHandler");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-salle
const createSalle = async (req, res, next) => {
  // create salle
  const { name, type, departement, blocName } = req.body;

  try {
    const departmentExist = await Departement.findById(departement);
    if (!departmentExist) {
      return next(
        new ErrorHandler("The specified departement does not exist", 404)
      );
    }
    const salle = new Salle({
      name,
      type,
      blocName,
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

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-sales
const getAllSalles = async (req, res, next) => {
  // read all salles
  try {
    const salles = await Salle.find({});
    res.status(200).json(salles);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-salle/:id
const getOneSalle = async (req, res, next) => {
  // read one Salle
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

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-salle/:id
const updateSalle = async (req, res, next) => {
  // update Salle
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

//------------------------------------------------------------------------------------------------------------------------------------DELETE /departements/:departementId/salles/:id
const deleteSalle = async (req, res, next) => {
  // delete salle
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

module.exports = {
  createSalle,
  getAllSalles,
  getOneSalle,
  updateSalle,
  deleteSalle,
};
