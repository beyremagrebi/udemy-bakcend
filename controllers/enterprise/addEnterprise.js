const nodemailer = require("nodemailer");

const User = require("../../models/User.js");
const Enterprise = require("../../models/Enterprise.js");
const generatePasswordHashed = require("../../utils/generatePassword.js");

const { enterpriseValidator, enterpriseValidateDefinedValues } = require('../../utils/inputValidators.js');
const { deleteFiles } = require("../../utils/fileUtils.js");
const { cacheUpdate, cacheHas } = require("../cacheController.js");
const { sendEmail } = require("../../utils/email-sender.js");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/add-entreprise

module.exports = async (req, res, next) => {
  
  let newEnterprise;
  let enterpriseAdmin;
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

    
    // guard: return error response if the enterprise object is invalid
    if (!enterpriseValidator(company.name, company.serialNumber, company.email, company.phone)) {
      deleteFiles(filesPaths);
      return res.status(400).json({
        message: "Invalid enterprise input",
        invalidData: company,
      });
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

    // create the company admin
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
              <p>Thank you,</p>
              <p>The Platform Team</p>
            </body>
          </html>`
    };
    
    await sendEmail(emailConfigs);

    // const transporter = nodemailer.createTransport({ service: "Gmail", auth: { user: process.env.EMAIL_ADDRESS, pass: process.env.EMAIL_PASS } });
    // await transporter.sendMail({
    //   from: process.env.EMAIL_ADDRESS,
    //   to: enterpriseAdmin.email,
    //   subject: "Welcome to Our Platform",
    //   html: `<html>
    //       <body>
    //         <p>Dear ${enterpriseAdmin.firstName} ${enterpriseAdmin.lastName},</p>
    //         <p>Welcome to our platform!</p>
    //         <p>Your account has been created successfully.</p>
    //         <p>Your password is: <strong>${plainPassword}</strong></p>
    //         <p>Thank you,</p>
    //         <p>The Platform Team</p>
    //       </body>
    //     </html>`,
    // });


    
    delete enterpriseAdmin.password;
    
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
    deleteFiles(filesPaths);
    if (newEnterprise !== undefined) newEnterprise.deleteOne();
    if (enterpriseAdmin !== undefined) enterpriseAdmin.deleteOne();
    console.log(error);
    return res.status(500).json({
      message: error.message,
    });
  }
};