const mongoose = require("mongoose");

const Matiere = require("../models/Matiere.js");
const Enterprise = require("../models/Enterprise.js");
const Classe = require("../models/Classe.js");
const User = require("../models/User.js");


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-matiere
const addMatiere = async (req, res, next) => {

  try {
    // (todo : authorization part...)

    const name = req.body['name'];
    const coeff = req.body['coeff'];
    const status = req.body['status'];
    const instructors = req.body['instructors'];
    const classes = req.body['classes'];
    const enterpriseId = req.user['enterprise'];



    const newMatiere = new Matiere({ name, coeff, status, enterpriseId });
    await newMatiere.save();

    const invalidClassesIds = new Set();
    if(classes) {
      for(const classeId of classes) {
        const classe = await Classe.findById(classeId);
        if(classe) {
          newMatiere.classes.push(classeId);
          classe.matiers.push(newMatiere['_id']);
          await classe.save();
        } else {
          invalidClassesIds.add(classeId);
        }
      }
    }

    const invalidInstructorsIds = new Set();
    if(instructors) {
      for(const instructorId of instructors) {
        const instructor = await User.findById(instructorId);
        if(instructor) {
          newMatiere.instructors.push(instructorId);
          instructor.matiers.push(newMatiere['_id']);
          await instructor.save();
        } else {
          invalidInstructorsIds.add(instructorId);
        }
      }
    }

    await newMatiere.save();
    return res.status(200).json({message: "matiere added successfully...", invalidClassesIds: Array.from(invalidClassesIds), invalidInstructorsIds: Array.from(invalidInstructorsIds)});

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
}


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-matieres
const addMatieres = async (req, res, next) => {

  try {
    // (todo : authorization part...)

    const matieres = req.body;

    const invalidClassesIds = new Set();
    const invalidInstructorsIds = new Set();
    
    const enterpriseId = req.user['enterprise'];
    
    for(const matiere of matieres) {
      const name = matiere['name'];
      const coeff = matiere['coeff'];
      const status = matiere['status'];
      const classes = matiere['classes'];
      const instructors = matiere['instructors'];

      const newMatiere = new Matiere({ name, coeff, status, enterpriseId });
      await newMatiere.save();

      // matieres <<=== relation ===>> class
      if(classes) {
        for(const classeId of classes) {
          const classe = await Classe.findById(classeId);
          if(classe) {
            newMatiere.classes.push(classeId);
            classe.matiers.push(newMatiere['_id']);
            await classe.save();
          } else {
            invalidClassesIds.add(classeId);
          }
        }
      }

      // matieres <<=== relation ===>> instructor
      if(instructors) {
        for(const instructorId of instructors) {
          const instructor = await User.findById(instructorId);
          if(instructor) {
            newMatiere.instructors.push(instructorId);
            instructor.matiers.push(newMatiere['_id']);
            await instructor.save();
          } else {
            invalidInstructorsIds.add(instructorId);
          }
        }
      }

      
      await newMatiere.save();
    }

    return res.status(200).json({ message: "matieres added successfully...", invalidClassesIds: Array.from(invalidClassesIds), invalidInstructorsIds: Array.from(invalidInstructorsIds) });

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
}

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise-matieres/:enterpriseId
const getEnterpriseMatiers = async (req, res, next) => {
  
  const enterpriseId = req.params['enterpriseId'];

  
  try {

    // (todo : authorization part...)

    if(!mongoose.isValidObjectId(enterpriseId) || !(await Enterprise.findById(enterpriseId))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid enterprise id'});
    }

    const matieres = await Matiere.find({ enterpriseId });
    res.status(200).json(matieres);

  } catch (error) {

    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  
  }

};


//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-matiere/:matiereId
const updateMatiere = async (req, res, next) => {
  
  const matiereId = req.params["matiereId"];

  try {
    // (todo : authorization part...)

    if(!mongoose.isValidObjectId(matiereId) || !(await Matiere.findById(matiereId))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid matiere id'});
    }

    const name = req.body['name'];
    const coeff = req.body['coeff'];

    await Matiere.findByIdAndUpdate(matiereId, { name, coeff });

    res.status(200).json({ message: `matiere with id ${matiereId} updated successfully...`});

    
  } catch (error) {

    console.log(error.message);
    res.status(500).json({
      message: "Internal Server Error",
    });

  }

};


//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-matiere/:matiereId
const deleteMatiereById = async (req, res, next) => {

  const matiereId = req.params["matiereId"];

  try {
    // (todo : authorization part...)

    if(!mongoose.isValidObjectId(matiereId)) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid matiere id'});
    }

    const matiere = await Matiere.findById(matiereId);
    if(!matiere) {
      return res.status(400).json({message: 'invalid matiere id'});
    }

    // we should loop throw the diffirent classes that have a reference to this `matiere` and delete that reference

    const classesIds = matiere['classes'];

    for(const classeId of classesIds) {
      const classe = await Classe.findById(classeId);
      if(classe) {
          classe['matiers'].pull(matiereId);
          await classe.save();
      }
    }

    const { acknowledged, deletedCount } = await Matiere.deleteOne({ '_id': matiereId });
    if(acknowledged === true) {
      return res.status(201).json({message: `matiere with id ${matiereId} deleted successfully`});
    } else {
      return res.status(400).json({message: `matiere with id ${matiereId} does not deleted`});
    }

  } catch (error) {
    console.log(error.message);
    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = { addMatiere, addMatieres, getEnterpriseMatiers, updateMatiere, deleteMatiereById };