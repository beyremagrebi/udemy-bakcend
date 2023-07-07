const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");

const User = require("../models/User.js");
const Enterprise = require("../models/Enterprise.js");
const generatePasswordHashed = require("../utils/generatePassword.js");
const { enterpriseValidator, enterpriseValidateDefinedValues } = require('../utils/inputValidators.js');
const { deleteFiles } = require("../utils/fileUtils.js");
const { cacheUpdate } = require("../controllers/cacheController");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprises
const addEnterprise = async (req, res, next) => {
  
  const filesPaths = {}; // needs to be visible for both the try and catch blocks

  try {
    // authorization part
    const adminId = req.user["_id"];
    const admin = await User.findById(adminId);
    // if(!admin || (admin['role'] !== 'super-admin' && admin['role'] !== 'commercial') ) {
    //   return res.status(401).json({ message: 'you are unauthorized '});
    // }

    const company = JSON.parse(req.body.company);
    const companyAdmin = JSON.parse(req.body.companyAdmin);
    const files = req.files;
    delete company.logoUrl;
    delete company.files;
    delete companyAdmin.imageUrl;
    delete companyAdmin.files;
    console.log(files);
    for (const key in files) {
      filesPaths[key] = (files[key]).map(file => file.path);
    }

    
    // Return error response if the enterprise object is invalid
    if (!enterpriseValidator(company.name, company.serialNumber, company.email, company.phone)) {
      deleteFiles(filesPaths);
      return res.status(400).json({
        message: "Invalid enterprise input",
        invalidData: company,
      });
    }

    // Check for duplicates in unique fields (serialNumber and email)
    if ((await Enterprise.findOne({ serialNumber: company.serialNumber })) || (await Enterprise.findOne({ email: company.email }))) {
      deleteFiles(filesPaths);
      return res.status(400).json({
        message: "Duplicate inputs",
        serialNumber: company.serialNumber,
        email: company.email,
      });
    }
    
    // TODO check for company admin information validity...
    // ...
  
    // new enterprise creation part ...
    const newEnterprise = await Enterprise.create({
      logoUrl: files && files['company.logo'] && files['company.logo'][0].filename,
      files: files && files['company.files'] && files['company.files'].map(file => file.filename),
      addedBy: adminId,
      ...company
    });

    

    // create the company admin
    const { hashedPassword, plainPassword } = await generatePasswordHashed(8, 50);
    const enterpriseAdmin = new User({
      ...companyAdmin,
      enterprise: newEnterprise._id.toString(),
      imageUrl: files && files['companyAdmin.image'] && files['companyAdmin.image'][0].filename,
      password: hashedPassword,
      role: "company-admin",
      files: files && files['companyAdmin.files'] && files['companyAdmin.files'].map(file => file.filename)
    });

    
    await enterpriseAdmin.save();
    
    

    // assign relation between documents part...
    admin.addedEnterprises.push(newEnterprise._id);
    await admin.save();
    newEnterprise.enterpriseAdmin = enterpriseAdmin._id;
    newEnterprise.save();

    // cache sync ...
    cacheUpdate("ADD", { key: newEnterprise.email });
    cacheUpdate("ADD", { key: newEnterprise.serialNumber });
    cacheUpdate("ADD", { key: enterpriseAdmin.email });

    return res.status(201).json({
      message: "The new enterprise added successfully",
      data: {
        enterprise: newEnterprise,
        companyAdmin: enterpriseAdmin
      },
    });

  } catch (error) {
    deleteFiles(filesPaths);
    console.log(error);
    return res.status(500).json({
      message: error.message,
    });
  }
};


//DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----------POST /api/add-entreprises
const addEnterprises = async (req, res, next) => {
  // only the super admin - commercial is authorized to add a new enterprise... (todo: authorization part...)
  const adminId = req.user["_id"];
  try {
    // authorization part
    const adminId = req.user["_id"];
    // const admin = await User.findById(adminId);
    // if(!admin || (admin['role'] !== 'super-admin' && admin['role'] !== 'commercial') ) {
    //   return res.status(401).json({ message: 'you are unauthorized '});
    // }

    const enterprise = req.body;
    const adminCompany = req.body;

    // Return error response if the enterprise object is invalid
    if (!enterpriseValidator(enterprise.name, enterprise.serialNumber, enterprise.email, enterprise.phone)) {
      return res.status(400).json({
        message: "Invalid enterprise input",
        invalidData: enterprise,
      });
    }
    if((await User.findOne({email:addEnterprises.email}))){
      return res.status(400).json({
        message: "Duplicate inputs",
        email: addEnterprises.email
      })
    }
    // Check for duplicates in unique fields (serialNumber and email)
    if (
      (await Enterprise.findOne({ serialNumber: enterprise.serialNumber })) ||
      (await Enterprise.findOne({ email: enterprise.email }))
    ) {
      return res.status(400).json({
        message: "Duplicate inputs",
        serialNumber: enterprise.serialNumber,
        email: enterprise.email,
      });
    }

    // By this point, we have verified that the enterprise information (name, serialNumber, email, and phone) is valid, so we add it
    const commercial = await User.findById(adminId);
    if (commercial) {
      // When adding an enterprise, we should add the ID of the admin that added this enterprise
      const newEnterprise = await Enterprise.create({
        logoUrl:req.file ? path.join(path.basename(req.file.filename)) : "https://media.licdn.com/dms/image/D4D22AQEmsZwhand0lQ/feedshare-shrink_800/0/1683061981152?e=1687996800&v=beta&t=XLtFnDeETpV4_zHOQO774oqfmED9jPwA_Ayd8bY_3SE",
        addedBy: adminId,
        ...enterprise
      });

      console.log(newEnterprise);
      commercial.addedEnterprises.push(newEnterprise["_id"].toString());
      await commercial.save();
    } else {
      return res.status(400).json({ message: "Invalid commercial ID" });
    }

    return res.status(201).json({
      message: "The new enterprise added successfully",
      data: {
        addedEnterprise: enterprise,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(401).json({
        message:
          "There is an enterprise that has the same value for the serial number field",
      });
    }
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};

//DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----DEPRECATED----------POST /api/add-enterprise-with-company-admin
const addEnterprisesWithCompanyAdmin = async (req, res, next) => {
  try {
    // authorization part
    const admin = await User.findById(req.user['_id']);

    if(!admin /* || (admin['role'] !== 'super-admin' && admin['role'] !== 'commercial') */ ) {
      return res.status(401).json({ message: 'you are unauthorized '});
    }

    const companyAdminInfos = req.body; // enterprise and company admin information

    let enterpriseName = null, enterpriseSerialNumber = null,enterpriseEmail = null, firstName = null, lastName = null, email = null, phone = null, address = null, imageUrl = null, stateZip = null;
    let siteWeb = null, montant = null, referenceFacture = null, matriculeFiscal = null, etat = null, city = null, cin = null, bank = null, cnssNumber = null, rib = null, addedBy = req.user["_id"];

    // return error response if there is at least one invalid enterprise input or any duplicates in a must unique fileds...
    const serialNumberSet = new Set(), emailSet = new Set();
    //----------------------------------------------------------------------------------------------data validation loop...
    for (const companyAdminInfo of companyAdminInfos) {
      // enterprise (company) essential data
      enterpriseName = companyAdminInfo["enterpriseName"];
      enterpriseSerialNumber = companyAdminInfo["enterpriseSerialNumber"];
      enterpriseEmail = companyAdminInfo["enterpriseEmail"];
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
      enterpriseEmail = companyAdminInfo["enterpriseEmail"];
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

      newEnterprises.push(await new Enterprise({ name: enterpriseName, serialNumber: enterpriseSerialNumber, email:enterpriseEmail, phone, addedBy }).save());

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
    const enterprises = await Enterprise.find().populate(
     {
       path: "enterpriseAdmin",
       select: "firstName lastName email imageUrl"
     }
    ).populate({
      path: "addedBy",
      select: "firstName lastName email imageUrl"
    });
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

    const enterprise = await Enterprise.findById(req.params["id"]).populate(
      {
        path: "enterpriseAdmin",
        select: "firstName lastName email imageUrl"
      }
     ).populate({
       path: "addedBy",
       select: "firstName lastName email imageUrl"
     });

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
  const newFiles = {}; // new added files to server
  try {
    const files = req.files;
    for (const key in files) {
      newFiles[key] = files[key].map(file => file.path);
    }

    // only the super-admin, commercial and company-admin are authorized
    const user = await User.findById(req.user['_id']);
    if(!user /* || (user.role !== 'super-admin' && user.role !== 'commercial' && !AUTHORIZED_ROLES.has(user.role)) || (AUTHORIZED_ROLES.has(user.role) && enterpriseId !== user.enterprise.toString()) */) {
      deleteFiles(newFiles);
      return res.status(401).json({ message: 'you are unauthorized'});
    }

    const enterprise = await Enterprise.findById(req.params.id);
    if (!mongoose.isValidObjectId(req.params.id) || !(enterprise)) {
      deleteFiles(newFiles);
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    const company = JSON.parse((req.body.company || "{}"));
    const filesToDelete = JSON.parse((req.body.filesToDelete || "[]")); // ["filename1.ext", "filename2.ext", "filename3.ext", "filename4.ext"]
    delete company.logoUrl;
    delete company.files;
    delete company.deletedFiles;

    if (!enterpriseValidateDefinedValues(req.body)) {
      deleteFiles(files);
      return res.status(400).json({message: "invalid enterprise update inputs"});
    }


    // delete company["serialNumber"]; // no one for the moment have the right to update of the serialNumber
    // company["users"] = company["users"] && company["users"].split(",");
    // company["posts"] = company["posts"] && company["posts"].split(",");


    // delete the list of files, after checking that they belong to this enterprise
    const enterpriseFileSet = new Set(enterprise.files);
    for (const filename of filesToDelete) {
      if (!enterpriseFileSet.has(filename)) continue;
      deleteFiles([path.resolve("uploads", filename)]);
      enterprise.files.pull(filename);
    }
    await enterprise.save();

    const updatedFields = {
      ...company
    };

    // if there is a new enterprise logo, DELETE THE OLD ONE...
    if (files && files['company.logo']) {
      deleteFiles([path.resolve("uploads", enterprise.logoUrl)]);
      updatedFields.logoUrl = files['company.logo'][0].filename;
    }

    // if there is new files to add
    if (files && files['company.files']) {
      files['company.files'].forEach(file => {
        enterprise.files.push(file.filename);
      });
      await enterprise.save();
    }


    // cache sync...
    let oldEmail, newEmail;
    if ("email" in company) {
      oldEmail = enterprise.email;
      newEmail = company.email;
    }
    let oldSerialNum, newSerialNum;
    if ("serialNumber" in company) {
      oldSerialNum = enterprise.serialNumber;
      newSerialNum = company.serialNumber;
    }
    
    await Enterprise.findByIdAndUpdate(req.params.id, updatedFields);
    
    // cache sync...
    if (newEmail) cacheUpdate("REPLACE", { oldKey: oldEmail, newKey: newEmail, value: true });
    if (newSerialNum) cacheUpdate("REPLACE", { oldKey: oldSerialNum, newKey: newSerialNum, value: true });

    res.status(200).json({ message: "enterprise updated successfully" });
  } catch (error) {
    deleteFiles(newFiles);
    console.log(error);
    return res.status(500).json({ message: "Internal server error" });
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
    const id = req.params.id;
    const enterprise = await Enterprise.findById(id);

    if ( !mongoose.isValidObjectId(id) || !enterprise) {
      // if the sent id is not valid or if it does not exist in our documents of entreprises...
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    await enterprise.deleteOne();

    // TODO delete the enterprise users...
    // ...
    
    // delete the enterprise files...
    const delEntFiles = (req.query.withFiles && req.query.withFiles === "false") ? false : true;
    if (delEntFiles) {
      const entFilePaths = [enterprise.logoUrl, ...enterprise.files].map(filename => path.resolve("uploads", filename));
      deleteFiles(entFilePaths);
    }
    
    // cache sync ...
    cacheUpdate("DELETE", { key: enterprise.email});
    cacheUpdate("DELETE", { key: enterprise.serialNumber});

    return res.status(201).json({ message: `enterprise with id ${id} deleted successfully` });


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
  addEnterprise
};
