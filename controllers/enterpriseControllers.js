const mongoose = require('mongoose');

const User = require('../models/User.js');
const Enterprise = require('../models/Enterprise.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise-admin
const addEnterpriseAdmin = async (req, res, next) => {
    const { firstName, lastName, email, phoneNumber, address, imageUrl, password, stateZip, entreprise, role, siteWeb,
              datePaiement, dateProchainPaiment, montant, referenceFacture, matriculeFiscal, etat, } = req.body;

    
    // first step is to check if there is any other user with the same email
    let isEmailExist = undefined;
    try {
        isEmailExist = await User.findOne({ email: email });
    } catch (error) {
        console.log(error.message);
        return res.status(500).json({
            message: error.message,
        });
    }

    if(isEmailExist) {
        console.log("the email is alrady attached to an existing user account");
        return res.status(401).json({
            message: "the email is alrady attached to an existing user account"
        });
    }


    try {
      const newUser = new User({
        firstName,
        lastName,
        email,
        phoneNumber,
        address,
        imageUrl,
        password,
        stateZip,
        entreprise,
        role: "enterprise-admin",
        siteWeb,
        datePaiement,
        dateProchainPaiment,
        montant,
        referenceFacture,
        matriculeFiscal,
        etat,
      });
      await newUser.save();
      res.status(201).json({
        message: "new entreprise admin added succussfully...",
      });
    } catch (error) {
      console.log(error.message);
      res.status(500).json({
        message: error.message,
      });
    }
  
    next();
};


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprises
const addEnterprise = async (req, res, next) => {

  // only the super admin is authorized to add a new entreprises... (todo : authorization part...)

  // const { name, email, phone, description, physiqualAddress, logoUrl, siteWeb, datePaiement, dateProchainPaiment,
  //         montant, referenceFacture, matriculeFiscal, etat, codePostal, ville } = req.body;

  // try {
  //   const newEntreprise = new Enterprise({ name, email, phone, description, physiqualAddress, logoUrl, siteWeb, datePaiement, dateProchainPaiment, montant, referenceFacture, matriculeFiscal, etat, codePostal, ville });
  //   await newEntreprise.save();
  //   res.status(201).json({
  //     message: 'new entreprise added successfully...'
  //   });

  // } catch (error) {
  //   console.log(error);
  //   res.status(500).json({
  //     message: error['message']
  //   })
  // }

  try {
    const enterprises = req.body;
    console.log(enterprises);
    await Enterprise.insertMany(enterprises);
    res.status(201).json({
        message: 'all the new entreprises added successfully...'
    });

  } catch (error) {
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
    // only the super admin is authorized and the entreprise admin... (todo: authorization part...)
    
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
    res.status(500).json({message: 'internal server error'});
  }
};


//------------------------------------------------------------------------------------------------------------------------------------PATCH /update-enterprise/:id
const updateEnterpriseById = async (req, res, next) => {

  try {

    if(!mongoose.isValidObjectId(req.params['id']) || !(await Enterprise.findById(req.params['id']))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({message: 'invalid enterprise id'});
    }

    const query = await Enterprise.findByIdAndUpdate(req.params['id'], req.body);

    res.status(200).json({message: 'enterprise updated successfully'});

  } catch (error) {
    console.log(error['message']);
    res.status(500).json({message: 'Internal server error'});
  }

};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /delete-enterprise/:id
const deleteEnterpriseById = async (req, res, next) => {
  try {
    // only the super admin is authorized to delete an entreprise... (todo : authorization part...)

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



module.exports = { addEnterpriseAdmin, addEnterprise, getAllEnterprises, getEnterpriseById, updateEnterpriseById, deleteEnterpriseById };