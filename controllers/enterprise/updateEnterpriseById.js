const path = require("path");
const mongoose = require("mongoose");
const User = require("../../models/User.js");
const Enterprise = require("../../models/Enterprise.js");
const { enterpriseValidateDefinedValues } = require('../../utils/inputValidators.js');
const { deleteFiles } = require("../../utils/fileUtils.js");
const { cacheUpdate, cacheHas } = require("../cacheController.js");
const Facility = require("../../models/Facility.js");
const fs = require('fs');


//------------------------------------------------------------------------------------------------------------------------------------PATCH /update-enterprise/:id
module.exports = async (req, res) => {
  const id = req.params["id"];
  // const AUTHORIZED_ROLES = new Set(["company-admin", "admin"]);
  const newFiles = {}; // new added files to server
  try {
    const files = req.files;
    for (const key in files) {
      newFiles[key] = files[key].map(file => file.path);
    }

    // only the super-admin, commercial and company-admin are authorized
    const user = await User.findById(req.user['_id']);
    if (!user /* || (user.role !== 'super-admin' && user.role !== 'commercial' && !AUTHORIZED_ROLES.has(user.role)) || (AUTHORIZED_ROLES.has(user.role) && enterpriseId !== user.enterprise.toString()) */) {
      deleteFiles(newFiles);
      return res.status(401).json({ message: 'you are unauthorized' });
    }

    const enterprise = await Enterprise.findById(id);
    // guard: the sent enterprise id is not valid or does not exist in the db
    if (!mongoose.isValidObjectId(id) || !(enterprise)) {
      deleteFiles(newFiles);
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    const company = JSON.parse((req.body.company || "{}"));
    const filesToDelete = JSON.parse((req.body.filesToDelete || "[]")); // ["filename1.ext", "filename2.ext", "filename3.ext", "filename4.ext"]
    const facilitiesToDelete = JSON.parse(req.body.facilitiesToDelete || "[]"); // ["id1","id2","id3"]
    const facilitiesToAdd = JSON.parse(req.body.facilitiesToAdd || "[]");
    delete company.logoUrl;
    delete company.files;
    delete company.deletedFiles;

    if (!enterpriseValidateDefinedValues(req.body)) {
      deleteFiles(files);
      return res.status(400).json({ message: "invalid enterprise update inputs" });
    }

    // guard: in case that the new email exist already...
    if (company.email && (enterprise.email !== company.email) && cacheHas(company.email)) {
      return res.status(400).json({ message: `Le nouveau courriel ${company.email} existe déjà dans notre base de données, merci de saisir un autre courriel` });
    }
    // guard: in case that the new name exist already...
    if (company.name && (enterprise.name !== company.name) && cacheHas(company.name.toLowerCase())) {
      return res.status(400).json({ message: `Le nom de l'entreprise existant :${company.name}, merci de saisir un autre nom` });
    } // Le nom de l’entreprise existant :XX, merci de saisir un autre nom

    // guard: in case that new serialNumber exist already...
    if (company.serialNumber && (enterprise.serialNumber !== company.serialNumber) && cacheHas(company.serialNumber)) {
      return res.status(400).json({ message: `Le numero du série de l'enterprise existant :${company.serialNumber}, merci de saisir un autre numero du série` });
    }


    // delete company["serialNumber"]; // no one for the moment have the right to update of the serialNumber
    // company["users"] = company["users"] && company["users"].split(",");
    // company["posts"] = company["posts"] && company["posts"].split(",");

    const facilities = JSON.parse(req.body.facilities || "[]");
    const companyAdmin = await User.findById(enterprise.enterpriseAdmin)

    if (facilities.length > 0) {
      await Promise.all(facilities.map(async (facility) => {
        if (facility._id) {
          const facilityExist = await Facility.findById(facility._id);
          if (facilityExist) {
            // Update existing facility if it exists
            facilityExist.name = facility.facilityName;
            facilityExist.type = facility.facilityType;
            facilityExist.serialNumber = facility.serialNumber;
            await facilityExist.save();
          }
        } else {
          // Create a new facility if _id is not provided
          const newFacility = new Facility({
            name: facility.facilityName,
            type: facility.facilityType,
            serialNumber: facility.serialNumber,
            enterpriseId: enterprise._id,
            users: [enterprise.enterpriseAdmin]
          });
          await newFacility.save();
          enterprise.facilities.push(newFacility._id);
          companyAdmin.ownedFacilities.push(newFacility._id);
        }
      }));
      await companyAdmin.save();
      await enterprise.save();
    }


    const enterpriseFacilitySet = new Set(enterprise.facilities);
    for (const facility of facilitiesToDelete) {
      if (!enterpriseFacilitySet.has(facility)) continue;
      enterprise.facilities.pull(facility);
      companyAdmin.ownedFacilities.pull(facility);
      const deletedFacility = await Facility.findOne(facility);
      if (deletedFacility) {
        await deletedFacility.deleteOne();
      } else {
        continue;
      }
    }
    for (const facility of facilitiesToAdd) {
      const facilityToAdd = new Facility({
        name: facility.name,
        type: facility.type,
        enterpriseId: enterprise._id,
        serialNumber: facility.serialNumber,
        users: [enterprise.enterpriseAdmin]
      });
      const savedFacility = await facilityToAdd.save();
      enterprise.facilities.push(savedFacility._id);
    }

    // delete the list of files, after checking that they belong to this enterprise
    const enterpriseFileSet = new Set(enterprise.files);
    for (const filename of filesToDelete) {
      if (!enterpriseFileSet.has(filename)) continue;
      deleteFiles([path.resolve("uploads", filename)]);
      deleteFiles([path.resolve("files", `enterprise-${enterprise._id}`, 'files', filename)]);
      enterprise.files.pull(filename);
    }
    await enterprise.save();
    await companyAdmin.save();

    const updatedFields = {
      ...company
    };
    const logoUrlToDelete = updatedFields.logoUrlToDelete;
    if (logoUrlToDelete) {
      deleteFiles(path.resolve("uploads", logoUrlToDelete));
      deleteFiles('files', `enterprise-${enterprise._id}`, 'images', logoUrlToDelete);
      updatedFields.logoUrl = "default-enterprise-icon.jpg";
      enterprise.logoUrl = "default-enterprise-icon.jpg";
      await enterprise.save();
    }
    // if there is a new enterprise logo image file, DELETE THE OLD ONE...
    if (files && files['company.logo']) {
      deleteFiles([path.resolve("uploads", enterprise.logoUrl)]);
      deleteFiles([path.resolve("files", `enterprise-${enterprise._id}`, 'images', enterprise.logoUrl)])
      updatedFields.logoUrl = files['company.logo'][0].filename;
    }

    // if there are new files to add
    if (files && files['company.files']) {
      for (const file of files['company.files']) {
        const sourceFilePath = file.path; // Assuming file.path contains the absolute path of the uploaded file
        const destinationDirectory = path.resolve('files', `enterprise-${enterprise._id}`, 'images'); // Adjust destination directory as needed
        const destinationFilePath = path.resolve(destinationDirectory, file.filename);
        // Copy the file to the destination directory
        fs.copyFileSync(sourceFilePath, destinationFilePath);
        // Add the filename to enterprise.files
        enterprise.files.push(file.filename);
      }
      await enterprise.save();
    }

    // cache sync...
    const cacheUpdates = [];

    // the new company information contains a new email
    if ("email" in company) cacheUpdates.push({ oldKey: enterprise.email, newKey: company.email });
    // the new company information contains a new serialNumber
    if ("serialNumber" in company) cacheUpdates.push({ oldKey: enterprise.serialNumber, newKey: company.serialNumber });
    // the new company information contains a new name
    if ("name" in company) cacheUpdates.push({ oldKey: enterprise.name.toLowerCase(), newKey: company.name.toLowerCase() });

    const updatedEnterprise = await Enterprise.findByIdAndUpdate(req.params.id, updatedFields, { new: true });

    // cache sync...
    cacheUpdate("REPLACE", cacheUpdates);

    res.status(200).json({ message: "enterprise updated successfully", updatedEnterprise });
  } catch (error) {
    if (error.code === 11000) {
      deleteFiles(newFiles);
      return res.status(400).json({ message: `Ce numéro de série : ${error.keyValue.serialNumber} de l'etablissement est déja utilise` });
    }
    deleteFiles(newFiles);
    return res.status(500).json({ message: "Internal server error" });
  }
};
