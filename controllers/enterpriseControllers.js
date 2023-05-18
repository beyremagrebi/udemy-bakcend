const path = require("path");

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User.js');
const Enterprise = require('../models/Enterprise.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
// const addEnterpriseAdmin = async (req, res, next) => {
  
//     // only the super admin is authorized to add a new entreprises... (todo : authorization part...)

    
//     try {

//       let isEmailExist = undefined;
//       // first step is to check if there is any other user with the same email or if the enterprise id is invalid
//       isEmailExist = await User.findOne({ email: req.body['email'] });
//       if(isEmailExist) {
//         return res.status(401).json({
//             message: "the email is alrady attached to an existing user account"
//         });
//       }

//       // encryption of the password before we save it in the database
//       const cryptedPassword = await bcrypt.hash(req.body['password'], 12);

//       const newUser = new User({
//         firstName: req.body['firstName'],
//         lastName: req.body['lastName'],
//         email: req.body['email'],
//         phoneNumber: req.body['phoneNumber'],
//         address: req.body['address'],
//         imageUrl: req.body['imageUrl'],
//         password: cryptedPassword,
//         stateZip: req.body['stateZip'],
//         enterprise: req.body['enterprise'],
//         role: "enterprise-admin",
//         siteWeb: req.body['siteWeb'],
//         datePaiement: req.body['datePaiement'],
//         dateProchainPaiment: req.body['dateProchainPaiment'],
//         montant: req.body['montant'],
//         referenceFacture: req.body['referenceFacture'],
//         matriculeFiscal: req.body['matriculeFiscal'],
//         etat: req.body['etat']
//       });
//       await newUser.save();
//       res.status(201).json({
//         message: "new entreprise admin added succussfully...",
//       });
//     } catch (error) {
//       console.log(error.message);
//       res.status(500).json({
//         message: error.message,
//       });
//     }
// };


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprises
const addEnterprises = async (req, res, next) => {

  // only the super admin is authorized to add a new enteeprises... (todo : authorization part...)

  try {
    const enterprises = req.body;
    await Enterprise.insertMany(enterprises);
    res.status(201).json({
        message: 'all the new entreprises added successfully...'
    });

  } catch (error) {
    if(error['code'] === 11000) {
      return res.status(401).json({
        message: "there is an entreprise that have the same value of the 'matriculeFiscal' field"
      })
    }
    console.log(error);
    res.status(500).json({
      message: error['message']
    })
  }

};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprises
const getAllEnterprises = async (req, res, next) => {
  // only the super admin is authorized to get all the enterprises... (todo : authorization part...)

  try {
    
    const enterprises = await Enterprise.find();
    res.status(200).json(enterprises);

  } catch (error) {
    console.log(error['message']);
    res.status(500).json({message: 'internal server error'});
  }
  
};


//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise/:id
const getEnterpriseById = async (req, res, next) => {
  
  try {
    // only the super admin is authorized and the enterprise admin... (todo: authorization part...)
    
    if(!mongoose.isValidObjectId(req.params['id'])) {
      return res.status(400).json({message: 'invalid enterprise id'});
    }

    const enterprise = await Enterprise.findById(req.params['id']);

    if(enterprise) {
      return res.status(200).json(enterprise);
    } else {
      return res.status(400).json({message: 'there is no enterprise with the given id'});
    }


  } catch (error) {
    console.log(error['message']);
    res.status(500).json({message: 'Internal server error'});
  }
};


//------------------------------------------------------------------------------------------------------------------------------------PATCH /update-enterprise/:id
const updateEnterpriseById = async (req, res, next) => {
  
  // only the super admin is authorized and the enterprise admin... (todo: authorization part...)


  // this endpoint will recive a form-data... so we need to handle the array of users and posts with a diffirent way...
  try {

    if(!mongoose.isValidObjectId(req.params['id']) || !(await Enterprise.findById(req.params['id']))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid enterprise id'});
    }

    // the comming list of ObjectId is with this format "objectId1, objectId2, objectId3"  we should transform it to an array ["objectId1", "objectId2", "objectId3"]
    
    console.log(req.body);
    delete req.body['serialNumber'];
    req.body['users'] = req.body['users'] && req.body['users'].split(',');
    req.body['posts'] = req.body['posts'] && req.body['posts'].split(',');
    console.log(req.body);

    const enterprise = await Enterprise.findByIdAndUpdate(req.params['id'], req.body);
    

    if(req.file) {
      enterprise.logoUrl = req.file.path;
      await enterprise.save();
    }


    /**
    req.file = {
      fieldname: 'logoUrl',
      originalname: 'cambg_5.jpg',
      encoding: '7bit',
      mimetype: 'image/jpeg',
      destination: 'C:\\square-project\\square-backend\\uploads',
      filename: 'cambg_5-1684335494488-569496347.jpg',
      path: 'C:\\square-project\\square-backend\\uploads\\cambg_5-1684335494488-569496347.jpg',
      size: 118378
    }
    */

    res.status(200).json({message: 'enterprise updated successfully'});

  } catch (error) {
    console.log(error['message']);
    res.status(500).json({message: 'Internal server error'});
  }

};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /delete-enterprise/:id
const deleteEnterpriseById = async (req, res, next) => {
  
  // only the super admin is authorized to delete an entreprise... (todo : authorization part...)

  try {

    if(!mongoose.isValidObjectId(req.params['id']) || !(await Enterprise.findById(req.params['id']))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid enterprise id'});
    }

    const { acknowledged, deletedCount } = await Enterprise.deleteOne({ '_id': req.params['id'] });
    
    if(acknowledged === true) {
      return res.status(201).json({message: `enterprise with id ${req.params['id']} deleted successfully`});
    } else {
      return res.status(400).json({message: `enterprise with id ${req.params['id']} does not deleted`});
    }

  } catch (error) {
    console.log(error['message']);
    res.status(500).json({message: 'Internal server error'});
  }

};



module.exports = { addEnterprises, getAllEnterprises, getEnterpriseById, updateEnterpriseById, deleteEnterpriseById };