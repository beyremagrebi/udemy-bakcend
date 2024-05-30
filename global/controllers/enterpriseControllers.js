// THIS ENTIER FILE IS DEPRECATED
// THIS ENTIER FILE IS DEPRECATED
// THIS ENTIER FILE IS DEPRECATED
// THIS ENTIER FILE IS DEPRECATED
// THIS ENTIER FILE IS DEPRECATED
// THIS ENTIER FILE IS DEPRECATED
// THIS ENTIER FILE IS DEPRECATED


const path = require("path");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");

const User = require("../models/User.js");
const Enterprise = require("../models/Enterprise.js");
const generatePasswordHashed = require("../../utils/generatePassword.js");
const { enterpriseValidator } = require('../../utils/inputValidators.js');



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
  addEnterprisesWithCompanyAdmin
};
