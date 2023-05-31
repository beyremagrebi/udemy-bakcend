const mongoose = require("mongoose");

const Salle = require("../models/Salle");
const Departement = require("../models/Departement");
const ErrorHandler = require("../utils/ErrorHandler");
const Classe = require("../models/Classe.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-salle
const createSalle = async (req, res, next) => {
  // create salles
  const salles = Array.isArray(req.body) ? req.body : req.body.salles;

  try {
    if (salles && salles.length > 0) {
      const departementId = salles.map((salle) => salle.departement);
      for (let i = 0; i < departementId.length; i++) {
        const departement = await Departement.findById(departementId[i]);
        if (!departement) {
          return next(
            new ErrorHandler(
              `The departement with ID ${departementId[i]} does not exist.`,
              404
            )
          );
        }
      }

      const savedSalles = await Salle.insertMany(salles);
      const salleIds = savedSalles.map((salle) => salle._id);

      for (let i = 0; i < departementId.length; i++) {
        const departement = await Departement.findByIdAndUpdate(
          departementId[i],
          { $push: { salles: salleIds } },
          { new: true }
        );
      }

      return res.status(201).json(savedSalles);
    } else {
      return res.status(400).json({
        success: false,
        message: "The request body is empty",
      });
    }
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
  const { id } = req.params; // salleId

  try {
    
    // inject a classId to the list of classes in this `salle`
    const classeId = req.body['classeId'];
    // verify the classe id
    if(classeId !== undefined && (!mongoose.isValidObjectId(classeId) || !(await Classe.findById(classeId)))) {
      // if classeId is defined BUT not valid or does not exist
      return res.status(400).json({message: 'invalid classe id'});
    }

    // check if the classeId is already exist in the array of classes...
    // retrive the list of existing classes id's and convert them from ObjectId to a String and insert them into our HashSet of unique classes ids
    const classeIdSet = new Set();
    (await Salle.findById(id, {classes: true}))['classes'].forEach(classeObjectId => classeIdSet.add(classeObjectId.toString()));

    if(classeIdSet.has(classeId)) {
      return res.status(400).json({message: `classe with this id ${classeId} is already exist in the list of classe in this classroom`});
    }

    const updateSale = await Salle.findByIdAndUpdate(
      id,
      {
        $set: req.body,
        $push: { classes: classeId }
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


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-classe-from-salle/:salleId/:classeId
const deleteClasseFromSalle = async (req, res, next) => {
  try {
    const salleId = req.params["salleId"];
    const classeId = req.params["classeId"];

    // salle & classe id verification
    if(!mongoose.isValidObjectId(salleId) || !(await Salle.findById(salleId)) || !mongoose.isValidObjectId(classeId)) {
      return res.status(400).json({message: 'salle or classe id not valid'});
    }

    const salle = await Salle.findById(salleId);
    salle.classes.pull(classeId);
    await salle.save();
    return res.status(200).json({message: "classe removed with success"});


  } catch (error) {
    console.error(error['message']);
    return res.status(500).json({message: "Internal server error"});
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
  deleteClasseFromSalle,
  deleteSalle,
};
