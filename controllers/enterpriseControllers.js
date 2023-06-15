const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const nodemailer = require("nodemailer");
const path = require('path')
const User = require("../models/User.js");
const Enterprise = require("../models/Enterprise.js");
const generatePasswordHashed = require("../utils/generatePassword.js");
const { enterpriseValidator } = require('../utils/inputValidators.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprises
const addEnterprises = async (req, res, next) => {
  // only the super admin - commercial is authorized to add a new enterprises... (todo : authorization part...)
  const adminId = req.user["_id"];
  try {
    // authorization part
    const adminId = req.user["_id"];
    // const admin = await User.findById(adminId);
    // if(!admin || (admin['role'] !== 'super-admin' && admin['role'] !== 'commercial') ) {
    //   return res.status(401).json({ message: 'you are unauthorized '});
    // }

    const enterprises = req.body;
    if (!Array.isArray(enterprises) || enterprises.length == 0) {
      return res.status(400).json({
        message: "please provide an array of enterprises that you want to add ",
      });
    }

    // return error response if there is at least one invalid enterprise input or any duplicates in a must unique fileds...
    const serialNumberSet = new Set(), emailSet = new Set();
    for (const {name, serialNumber, email, phone} of enterprises) {
      if (!enterpriseValidator(name, serialNumber, email, phone)) {
        return res
          .status(400)
          .json({ message: "invalid enterprise inputs", invalidData: {name, serialNumber, email, phone}});

      } else if (serialNumberSet.has(serialNumber) || emailSet.has(email) || (await Enterprise.findOne({serialNumber})) || (await Enterprise.findOne({email}))) {
        const response = { message: "duplicte inputs" };
        if(serialNumberSet.has(serialNumber)) {
          response.serialNumber = serialNumber;
        }
        if(emailSet.has(email)) {
          response.email = email;
        }
        return res.status(400).json(response);
      } else {
        serialNumberSet.add(serialNumber);
        emailSet.add(email);
      }
    }

    // by this point we verified that all the enterprises information (name, serialNumber, email and phone ) are valid so we add them
    const commercial = await User.findById(adminId);
    if (commercial) {
      for (const enterprise of enterprises) {
        // when we add an enterprise we should add the id of the admin that added this enterpise
        const newEnterprise = await Enterprise.create({
          name: enterprise["name"],
          serialNumber: enterprise["serialNumber"],
          addedBy: adminId,
        });
        console.log(newEnterprise);
        commercial.addedEnterprises.push(newEnterprise["_id"].toString());
        await commercial.save();
      }
    } else {
      return res.status(400).json({ message: "invalid commercial id" });
    }

    return res.status(201).json({
      message: "all the new entreprises added successfully...",
      data: {
        addedEnterprises: enterprises,
      },
    });
  } catch (error) {
    if (error["code"] === 11000) {
      return res.status(401).json({
        message:
          "there is an entreprise that have the same value of the serial number field",
      });
    }
    console.log(error);
    res.status(500).json({
      message: error["message"],
    });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-enterprise-with-company-admin
const addEnterprisesWithCompanyAdmin = async (req, res, next) => {
  try {
    // authorization part
    const admin = await User.findById(req.user['_id']);

    if(!admin /* || (admin['role'] !== 'super-admin' && admin['role'] !== 'commercial') */ ) {
      return res.status(401).json({ message: 'you are unauthorized '});
    }

    const companyAdminInfos = req.body; // enterprise and company admin information

    let enterpriseName = null, enterpriseSerialNumber = null, firstName = null, lastName = null, email = null, phone = null, address = null, imageUrl = null, stateZip = null;
    let siteWeb = null, montant = null, referenceFacture = null, matriculeFiscal = null, etat = null, city = null, cin = null, bank = null, cnssNumber = null, rib = null, addedBy = req.user["_id"];

    // return error response if there is at least one invalid enterprise input or any duplicates in a must unique fileds...
    const serialNumberSet = new Set(), emailSet = new Set();
    //----------------------------------------------------------------------------------------------data validation loop...
    for (const companyAdminInfo of companyAdminInfos) {
      // enterprise (company) essential data
      enterpriseName = companyAdminInfo["enterpriseName"];
      enterpriseSerialNumber = companyAdminInfo["enterpriseSerialNumber"];
      // company admin essential data
      firstName = companyAdminInfo["firstName"];
      lastName = companyAdminInfo["lastName"];
      email = companyAdminInfo["email"];
      phone = companyAdminInfo["phoneNumber"];
      address = companyAdminInfo["address"];
      imageUrl = companyAdminInfo["imageUrl"];
      stateZip = companyAdminInfo["stateZip"];
      siteWeb = companyAdminInfo["siteWeb"];
      montant = companyAdminInfo["montant"];
      referenceFacture = companyAdminInfo["referenceFacture"];
      matriculeFiscal = companyAdminInfo["matriculeFiscal"];
      etat = companyAdminInfo["etat"];
      city = companyAdminInfo["city"];
      cin = companyAdminInfo["cin"];
      bank = companyAdminInfo["bank"];
      cnssNumber = companyAdminInfo["cnssNumber"];
      rib = companyAdminInfo["rib"];

      if (!enterpriseValidator(enterpriseName, enterpriseSerialNumber, email, phone)) {
        return res.status(400).json({ message: "invalid enterprise inputs", invalidData: {enterpriseName, enterpriseSerialNumber, email, phone}});
      } else if (serialNumberSet.has(enterpriseSerialNumber) || emailSet.has(email) || (await Enterprise.findOne({serialNumber: enterpriseSerialNumber})) || (await User.findOne({email}))) {
        return res.status(400).json({ message: "duplicte inputs", enterpriseSerialNumber, email});
      } else {
        serialNumberSet.add(enterpriseSerialNumber);
        emailSet.add(email);
      }
    }
    //----------------------------------------------------------------------------------------------end data validation loop...

    // Enterprise (Company) and Company Admin Creation part...
    const newEnterprises = new Array(), newCompanyAdmins = new Array();
    for (const companyAdminInfo of companyAdminInfos) {
      // enterprise (company) essential data
      enterpriseName = companyAdminInfo["enterpriseName"];
      enterpriseSerialNumber = companyAdminInfo["enterpriseSerialNumber"];
      // company admin essential data
      firstName = companyAdminInfo["firstName"];
      lastName = companyAdminInfo["lastName"];
      email = companyAdminInfo["email"];
      phoneNumber = companyAdminInfo["phoneNumber"];
      address = companyAdminInfo["address"];
      imageUrl = companyAdminInfo["imageUrl"];
      stateZip = companyAdminInfo["stateZip"];
      siteWeb = companyAdminInfo["siteWeb"];
      montant = companyAdminInfo["montant"];
      referenceFacture = companyAdminInfo["referenceFacture"];
      matriculeFiscal = companyAdminInfo["matriculeFiscal"];
      etat = companyAdminInfo["etat"];
      city = companyAdminInfo["city"];
      cin = companyAdminInfo["cin"];
      bank = companyAdminInfo["bank"];
      cnssNumber = companyAdminInfo["cnssNumber"];
      rib = companyAdminInfo["rib"];

      newEnterprises.push(await new Enterprise({ name: enterpriseName, serialNumber: enterpriseSerialNumber, email, phone, addedBy }).save());

      // retrive the id of the new inserted enterprise
      const enterpriseId = newEnterprises[newEnterprises.length - 1]["_id"] && newEnterprises[newEnterprises.length - 1]["_id"].toString();

      const { hashedPassword, plainPassword } = await generatePasswordHashed(8, 20);

      newCompanyAdmins.push(await User.create({ firstName, lastName, email, phoneNumber: phone, address, imageUrl, password: hashedPassword, stateZip, enterprise: enterpriseId, role: "company-admin", siteWeb, montant, referenceFacture, matriculeFiscal, city, cin, bank, cnssNumber, rib}));
      // after the creation of the company admin we should go to the new added enterprise document and assign the `enterpriseAdmin` field
      newEnterprises[newEnterprises.length - 1].enterpriseAdmin = newCompanyAdmins[newCompanyAdmins.length - 1]["_id"].toString();
      await newEnterprises[newEnterprises.length - 1].save();

      // affect the new created enterprise to this commercial that have added it
      admin.addedEnterprises.push(newEnterprises[newEnterprises.length - 1]["_id"].toString());
      await admin.save();

      // send email to the company admin that contains his password
      const transporter = nodemailer.createTransport({ service: "Gmail", auth: { user: process.env.EMAIL_ADDRESS, pass: process.env.EMAIL_PASS } });
      await transporter.sendMail({
        from: process.env.EMAIL_ADDRESS,
        to: email,
        subject: "Welcome to Our Platform",
        html: `<html>
            <body>
              <p>Dear ${lastName},</p>
              <p>Welcome to our platform!</p>
              <p>Your account has been created successfully.</p>
              <p>Your password is: <strong>${plainPassword}</strong></p>
              <p>Thank you,</p>
              <p>The Platform Team</p>
            </body>
          </html>`,
      });
      delete newCompanyAdmins[newCompanyAdmins.length - 1]["password"];
    }

    res.status(201).json({ message: "enterprise and company-admin created successfully", data: { newEnterprises, newCompanyAdmins } });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprises
const getAllEnterprises = async (req, res, next) => {
  try {
    // only the super admin or the commercial is authorized to get all the enterprises
    // authorization part
    // const admin = await User.findById(req.user['_id']);
    // if(!admin || (admin.role !== 'super-admin' && admin.role !== 'commercial')) {
    //   return res.status(401).json({ message: 'you are unauthorized '});
    // }
    const enterprises = await Enterprise.find();
    res.status(200).json(enterprises);
  } catch (error) {
    console.log(error["message"]);
    res.status(500).json({ message: "internal server error" });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-enterprise/:id
const getEnterpriseById = async (req, res, next) => {
  const enterpriseId = req.params["id"];
  // if our user has one of this roles he need to a member of the same enterprise otherwise if he is a super-admin or a commercial he have permission to access without any check
  const AUTHORIZED_ROLES = new Set([
    "company-admin",
    "admin",
    "editor",
    "instructor",
    "student",
    "responsable",
  ]);

  try {
    if (!mongoose.isValidObjectId(req.params["id"])) {
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    // only the super admin, the commercial and the enterprise members are authorized
    // const user = await User.findById(req.user['_id']);
    // if(!user || (user.role !== 'super-admin' && user.role !== 'commercial' && !AUTHORIZED_ROLES.has(user.role)) || (AUTHORIZED_ROLES.has(user.role) && enterpriseId !== user.enterprise.toString())) {
    //   console.log(user.role, user.enterprise);
    //   return res.status(401).json({ message: 'you are unauthorized'});
    // }

    const enterprise = await Enterprise.findById(req.params["id"]);

    if (enterprise) {
      return res.status(200).json(enterprise);
    } else {
      return res
        .status(400)
        .json({ message: "there is no enterprise with the given id" });
    }
  } catch (error) {
    console.log(error["message"]);
    res.status(500).json({ message: "Internal server error" });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------PATCH /update-enterprise/:id
const updateEnterpriseById = async (req, res, next) => {
  const enterpriseId = req.params["id"];
  const AUTHORIZED_ROLES = new Set(["company-admin", "admin"]);
  console.log("update enterprise by id---------------------------------------------------------------------------------------", req.params["id"], req.body);
  
  // this endpoint will recive a form-data... so we need to handle the array of users and posts with a diffirent way...
  try {
    // only the super-admin, commercial and company-admin are authorized
    const user = await User.findById(req.user['_id']);
    if(!user /* || (user.role !== 'super-admin' && user.role !== 'commercial' && !AUTHORIZED_ROLES.has(user.role)) || (AUTHORIZED_ROLES.has(user.role) && enterpriseId !== user.enterprise.toString()) */) {
      return res.status(401).json({ message: 'you are unauthorized'});
    }

    if ( !mongoose.isValidObjectId(req.params["id"]) || !(await Enterprise.findById(req.params["id"])) ) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    // the comming list of ObjectId is with this format "objectId1,objectId2,objectId3"  we should transform it to an array ["objectId1", "objectId2", "objectId3"]

    // todo -------------------------------------------- input validation part
    if(!enterpriseValidator(req.body.name, req.body.serialNumber, req.body.email, req.body.phone)) {
      return res.status(400).json({message: "invalid enterprise update inputs"});
    }


    delete req.body["serialNumber"];
    req.body["users"] = req.body["users"] && req.body["users"].split(",");
    req.body["posts"] = req.body["posts"] && req.body["posts"].split(",");

    const enterprise = await Enterprise.findByIdAndUpdate(req.params["id"], req.body);

    if (req.file) {
      enterprise.logoUrl = req.file.filename;
      await enterprise.save();
    }

    res.status(200).json({ message: "enterprise updated successfully" });
  } catch (error) {
    console.log(error)
    res.status(500).json({ message: "Internal server error" });
  }
};

//------------------------------------------------------------------------------------------------------------------------------------DELETE /delete-enterprise/:id
const deleteEnterpriseById = async (req, res, next) => {
  try {
    // only the super-admin and the commercial are authorized to delete an entreprise...
    // const admin = await User.findById(req.user['_id']);
    // if(!admin || (admin['role'] !== 'super-admin' && admin['role'] !== 'commercial')) {
    //   return res.status(401).json({ message: 'you are unauthorized '});
    // }

    if ( !mongoose.isValidObjectId(req.params["id"]) || !(await Enterprise.findById(req.params["id"]))) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    const { acknowledged, deletedCount } = await Enterprise.deleteOne({
      _id: req.params["id"],
    });

    if (acknowledged === true) {
      return res.status(201).json({
        message: `enterprise with id ${req.params["id"]} deleted successfully`,
      });
    } else {
      return res.status(400).json({
        message: `enterprise with id ${req.params["id"]} does not deleted`,
      });
    }
  } catch (error) {
    console.log(error["message"]);
    res.status(500).json({ message: "Internal server error" });
  }
};


//------------------------------------------------MICROSERVICES--COMMUNICATIONS--ENDPOINTS------------------------------------------------
const addPostInEnterprise = async(req, res) => {
  try {
      const { enterpriseId } = req.params;

      // Find the user by ID and enterprise reference
      const enterpise = await Enterprise.findOne({
          _id: enterpriseId,
      });

      if (!enterpise) {
          return res
              .status(404)
              .json({ message: "User not found in this enterprise" });
      }

      // Update the user's posts field
      enterpise.posts = [...enterpise.posts, req.body.posts];

      // Save the updated user
      await enterpise.save();

      // Send a response with the updated user
      res.status(200).json({ message: "post created successfully", enterpise });
  } catch (error) {
      // Handle any error that occurs during the process
      res
          .status(500)
          .json({ message: "Internal server error", error: error.message });
  }
};

module.exports = {
  addEnterprises,
  addEnterprisesWithCompanyAdmin,
  getAllEnterprises,
  getEnterpriseById,
  updateEnterpriseById,
  deleteEnterpriseById,
};
