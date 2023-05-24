const Departement = require("../models/Departement");
const ErrorHandler = require("../utils/ErrorHandler");
// const classeModel = require("../models/ClasseExample");<
const Salle = require("../models/Salle");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-department
createDepartement = async (req, res, next) => {
  const { name } = req.body;
  try {
    const departement = new Departement({
      name,
    });
    const saveDepartement = await departement.save();
    res.status(201).json(saveDepartement);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};


//------------------------------------------------------------------------------------------------------------------------------------GET /api/all-departements
getAllDepartments = async (req, res, next) => {
  try {
    const departements = await Departement.find({});
    res.status(200).json(departements);
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-departement/:id
getOneDepartement = async (req, res, next) => {
  const { id } = req.params;
  try {
    const departement = await Departement.findById(id);
    departement
      ? res.status(200).json(departement)
      : res
          .status(404)
          .json({ message: "there is no departement with this id" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-departement/:id
updateDepartement = async (req, res, next) => {
  const { id } = req.params;
  try {
    const updateDepartement = await Departement.findByIdAndUpdate(
      id,
      { $set: req.body },
      { new: true }
    );
    updateDepartement
      ? res.status(200).json({
          message: "departement is updated successfully",
          data: updateDepartement,
        })
      : res
          .status(404)
          .json({ message: "there is no departement with this id" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-departement/:id
deleteDepartement = async (req, res, next) => {
  const { id } = req.params;
  try {
    const departement = await Departement.findById(id);
    if (!departement) {
      return res.status(404).json({ message: "Departement not found" });
    }
    await Salle.deleteMany({ _id: { $in: departement.salles } }); // delete all salles associated of a departement
    await departement.deleteOne();
    res
      .status(200)
      .json({ message: "Departement and associated salles deleted" });
  } catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
};


module.exports = { createDepartement, deleteDepartement, getAllDepartments, getOneDepartement, updateDepartement };