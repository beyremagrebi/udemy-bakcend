const fs = require('fs');
const path = require('path');

const User = require("../../models/User.js");
const Enterprise = require("../../models/Enterprise.js");
const InvoicesConfig = require('../../models/InvoicesConfig.js');
const generatePasswordHashed = require("../../utils/generatePassword.js");

const { enterpriseValidator, enterpriseValidateDefinedValues } = require('../../utils/inputValidators.js');
const { deleteFiles } = require("../../utils/fileUtils.js");
const { cacheUpdate, cacheHas } = require("../cacheController.js");
const { sendEmail } = require("../../utils/email-sender.js");
const { emailRegEx, userNameRegEx } = require("../../utils/regular-expressions.js");
const Facility = require('../../models/Facility.js');

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise

module.exports = async (req, res, next) => {
  let newEnterprise;
  let enterpriseAdmin;
  let invoicesConfig;
  const facilities = [];
  const filesPaths = {}; // needs to be visible for both the try and catch blocks
  try {
    // guard: authorization part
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

    
    // guard: return error response if the enterprise or the company admin information are invalid
    const isCompanyValid = enterpriseValidator(company.name, company.serialNumber, company.email, company.phone);
    const isCompAdminValid = (emailRegEx.test(companyAdmin.email)) && (userNameRegEx.test(companyAdmin.firstName)) && (userNameRegEx.test(companyAdmin.lastName)); // update me when the user validator are ready
    if (!isCompanyValid || !isCompAdminValid) {
      deleteFiles(filesPaths);
      const response = { message: "invalid inputs" };
      if (!isCompanyValid) response.company = company;
      if (!isCompAdminValid) response.companyAdmin = companyAdmin;
      return res.status(400).json(response);
    }

    // guard: check - from cache - for duplicates in unique fields (serialNumber and email)
    if (cacheHas(company.serialNumber) || cacheHas(company.email) || cacheHas(companyAdmin.email)) {
      deleteFiles(filesPaths);
      const response = { message: "duplicate inputs" };
      if (cacheHas(company.email)) response["company.email"] = company.email;
      if (cacheHas(company.serialNumber)) response["company.serialNumber"] = company.serialNumber;
      if (cacheHas(companyAdmin.email)) response["companyAdmin.email"] = companyAdmin.email;
      return res.status(400).json(response);
    }
  
    // new enterprise creation part ...
    newEnterprise = await Enterprise.create({
      logoUrl: files && files['company.logo'] && files['company.logo'][0].filename,
      files: files && files['company.files'] && files['company.files'].map(file => file.filename),
      addedBy: adminId,
      ...company
    });

    
    // create the company admin user
    const { hashedPassword, plainPassword } = await generatePasswordHashed(8, 50);
    enterpriseAdmin = new User({
      ...companyAdmin,
      enterprise: newEnterprise._id,
      imageUrl: files && files['companyAdmin.image'] && files['companyAdmin.image'][0].filename,
      password: hashedPassword,
      role: "company-admin",
      files: files && files['companyAdmin.files'] && files['companyAdmin.files'].map(file => file.filename)
    });
    await enterpriseAdmin.save();


    // create the invoices config part
    invoicesConfig = new InvoicesConfig({ enterpriseId: newEnterprise._id });
    await invoicesConfig.save();
    newEnterprise.invoicesConfigId = invoicesConfig._id;
    
    //--------------------------------------------------------------------------- Start facility part
    const facilitiesToInsert = JSON.parse(req.body.facility);
    
    if(facilitiesToInsert.length > 1){
      facilitiesToInsert.map(facilityData=>({
        name:facilityData.facilityName,
        type:facilityData.facilityType,
        enterpriseId:newEnterprise._id,
        users:[enterpriseAdmin._id]
      }));
      
      
      for (const facility of facilitiesToInsert) {
       
        const newFacility = new Facility({
          name:facility.facilityName,
          type:facility.facilityType,
          serialNumber:facility.facilitySerialNumber,
          enterpriseId:newEnterprise._id,
          users:[enterpriseAdmin._id]
        });
        await newFacility.save();
        facilities.push(newFacility);
        newEnterprise.facilities.push(newFacility._id);
      }
      
      // Update the enterprise and admin with the new facility IDs
      await newEnterprise.save();
      enterpriseAdmin.ownedFacilities.push(...facilities.map(facility => facility._id));
      await enterpriseAdmin.save();
    }else if(facilitiesToInsert.length === 1){
      const facilityTypes = facilitiesToInsert.map(facility => facility.facilityType);
      const facilityTypesString = facilityTypes.join(', ');
      const facility = new Facility({
        name:newEnterprise.name,
        type:facilityTypesString,
        phone:newEnterprise.phone,
        secondaryPhone:newEnterprise.secondaryPhone,
        description:newEnterprise.description,
        physiqualAddress:newEnterprise.physiqualAddress,
        logoUrl:newEnterprise.logoUrl,
        siteWeb:newEnterprise.siteWeb,
        paymentDate:newEnterprise.paymentDate,
        nextPaymentDate:newEnterprise.nextPaymentDate,
        montant:newEnterprise.montant,
        enterpriseAdmin:newEnterprise.enterpriseAdmin,
        serialNumber:newEnterprise.serialNumber,
        files:newEnterprise.files,
        enterpriseId:newEnterprise._id
      });
      const savedFacility = await facility.save();
      newEnterprise.facilities.push(savedFacility._id);
      enterpriseAdmin.ownedFacilities.push(savedFacility._id);
      await newEnterprise.save();
      await enterpriseAdmin.save();
    }else{
      return res.status(400).json({message:"You should be have a facility"})
    }
    
   
    //---------------------------------------------------------------------------End facility part

    // assign relation between documents part...
    admin.addedEnterprises.push(newEnterprise._id);
    await admin.save();
    newEnterprise.enterpriseAdmin = enterpriseAdmin._id;
    newEnterprise.save();

    // send email for the company and for company admin
    const emailConfigs = {
      service: "Gmail",
      user: process.env.EMAIL_ADDRESS,
      pass: process.env.EMAIL_PASS,
      from: process.env.EMAIL_ADDRESS,
      to: enterpriseAdmin.email,
      subject: "Welcome to Square ERP",
      html: `<html>
            <body>
              <p>Dear ${enterpriseAdmin.firstName} ${enterpriseAdmin.lastName},</p>
              <p>Welcome to our platform!</p>
              <p>Your account has been created successfully.</p>
              <p>Your password is: <strong>${plainPassword}</strong></p>
              <p> you can login throw this link : <a href="${process.env.FRONT_BASE_URL}"> ${process.env.FRONT_BASE_URL} </a>
              <p>Thank you,</p>
              <p>The Platform Team</p>
            </body>
          </html>`
    };

    await sendEmail(emailConfigs);
    delete enterpriseAdmin.password;

    fs.mkdirSync(path.resolve('files', `enterprise-${newEnterprise._id}`, 'invoices'), { recursive: true }); // invoices folder
    fs.mkdirSync(path.resolve('files', `enterprise-${newEnterprise._id}`, 'images'), { recursive: true }); // images folder

   
    const filesCategories = { images: [newEnterprise.logoUrl, enterpriseAdmin.imageUrl], otherFiles: [...newEnterprise.files, ...enterpriseAdmin.files]};
    
    // copy them instead of moving them for the momment
    for (const key in filesCategories) {
      const fileNames = filesCategories[key];
      if (key === 'images') {
        for (const fileName of fileNames) {
          // fs.renameSync(path.resolve('uploads', fileName), path.resolve('files', `enterprise-${newEnterprise._id}`, 'images', fileName));
          fs.copyFileSync(path.resolve('uploads', fileName), path.resolve('files', `enterprise-${newEnterprise._id}`, 'images', fileName));
        }
      } else {
        for (const fileName of fileNames) {
          // fs.renameSync(path.resolve('uploads', fileName), path.resolve('files', `enterprise-${newEnterprise._id}`, fileName));
          fs.copyFileSync(path.resolve('uploads', fileName), path.resolve('files', `enterprise-${newEnterprise._id}`, fileName));
        }
      }
    }

    // cache sync...
    cacheUpdate("ADD", [{ key: newEnterprise.email }, { key: newEnterprise.serialNumber }, { key: enterpriseAdmin.email }]);
    
    return res.status(201).json({
      message: "The new enterprise added successfully",
      data: {
        enterprise: newEnterprise,
        companyAdmin: enterpriseAdmin
      },
    });

  } catch (error) {
    if(error.code === 11000){
      newEnterprise.deleteOne();
      enterpriseAdmin.deleteOne();
      invoicesConfig.deleteOne();
      return res.status(400).json({message:`Ce numéro de série : ${error.keyValue.serialNumber} de l'etablissement est déja utilise`})
    }
    // clean up ...
    deleteFiles(filesPaths);
    // delete the enterprise files folder in files...
    fs.rm(path.resolve('files', `enterprise-${newEnterprise._id}`), { recursive: true }, (err) => {
      if (err) console.log(error);
    });
    
    if (newEnterprise !== undefined) newEnterprise.deleteOne();
    if (enterpriseAdmin !== undefined) enterpriseAdmin.deleteOne();
    if (invoicesConfig) invoicesConfig.deleteOne();

    facilities.forEach((facility) => {
      facility.deleteOne();
    });
    console.log(error);
    return res.status(500).json({
      message: error.message,
    });
  }
};