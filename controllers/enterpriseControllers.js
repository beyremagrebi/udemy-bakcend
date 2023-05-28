const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User.js');
const Enterprise = require('../models/Enterprise.js');


//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprises
const addEnterprises = async (req, res, next) => {

  // only the super admin is authorized to add a new enteeprises... (todo : authorization part...)

  try {
    const enterprises = req.body;
    // check for the validity of the enterprise name and serial number
    const validEnterprises = new Array(), invalidEnterprises = new Array();
    for(const enterprise of enterprises) {
      if(!enterprise['name'] || enterprise['name'].length < 5 || !enterprise['serialNumber'] || enterprise['serialNumber'].length < 5 || (await Enterprise.findOne({ serialNumber : enterprise['serialNumber']}))) {
        invalidEnterprises.push(enterprise); // it can be invalid for 3 reason: name or serialNumber are short or if there exist an enterprise with the same serial number in the database
      } else {
        validEnterprises.push(enterprise);
        await Enterprise.create(enterprise);
      }

    }

    return res.status(201).json({
        message: 'all the new entreprises added successfully...',
        data: {
          "createdEnterprises": validEnterprises,
          "invalidEnterprises": invalidEnterprises
        }
    });

  } catch (error) {
    if(error['code'] === 11000) {
      return res.status(401).json({
        message: "there is an entreprise that have the same value of the serial number field"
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

    // the comming list of ObjectId is with this format "objectId1,objectId2,objectId3"  we should transform it to an array ["objectId1", "objectId2", "objectId3"]
    
    delete req.body['serialNumber'];
    req.body['users'] = req.body['users'] && req.body['users'].split(',');
    req.body['posts'] = req.body['posts'] && req.body['posts'].split(',');

    const enterprise = await Enterprise.findByIdAndUpdate(req.params['id'], req.body);
    

    if(req.file) {
      enterprise.logoUrl = req.file.filename;
      await enterprise.save();
    }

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