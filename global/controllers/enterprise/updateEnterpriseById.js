const path = require("path");
const mongoose = require("mongoose");
const fs = require("fs");
const User = require("../../models/User.js");
const Enterprise = require("../../models/Enterprise.js");
const { enterpriseValidateDefinedValues } = require("../../../utils/inputValidators.js");
const { deleteFiles } = require("../../../utils/fileUtils.js");
const { cacheUpdate, cacheHas } = require("../../controllers/cacheController.js");
const Facility = require("../../models/Facility.js");
const ScholarityConfigModels = require("../../models/ScholarityConfig.js");

module.exports = async (req, res) => {
  const id = req.params["id"];
  const newFiles = {}; // new added files to server

  try {
    const files = req.files;
    for (const key in files) {
      newFiles[key] = files[key].map((file) => file.path);
    }

    // only the super-admin, commercial and company-admin are authorized
    const user = await User.findById(req.user["_id"]);
    if (!user) {
      deleteFiles(newFiles);
      return res.status(401).json({ message: "you are unauthorized" });
    }

    const enterprise = await Enterprise.findById(id);
    if (!mongoose.isValidObjectId(id) || !enterprise) {
      deleteFiles(newFiles);
      return res.status(400).json({ message: "invalid enterprise id" });
    }

    const company = JSON.parse(req.body.company || "{}");
    const filesToDelete = JSON.parse(req.body.filesToDelete || "[]");
    const facilitiesToDelete = JSON.parse(req.body.facilitiesToDelete || "[]");
    const facilitiesToAdd = JSON.parse(req.body.facilitiesToAdd || "[]");

    delete company.logoUrl;
    delete company.files;
    delete company.deletedFiles;

    if (!enterpriseValidateDefinedValues(req.body)) {
      deleteFiles(files);
      return res.status(400).json({ message: "invalid enterprise update inputs" });
    }

    if (company.email && enterprise.email !== company.email && cacheHas(company.email.toLowerCase())) {
      return res.status(400).json({
        message: `Le nouveau courriel ${company.email} existe déjà dans notre base de données, merci de saisir un autre courriel`,
      });
    }

    if (company.name && enterprise.name !== company.name && cacheHas(company.name.toLowerCase())) {
      return res.status(400).json({
        message: `Le nom de l'entreprise existant :${company.name}, merci de saisir un autre nom`,
      });
    }

    if (company.serialNumber && enterprise.serialNumber !== company.serialNumber && cacheHas(company.serialNumber)) {
      return res.status(400).json({
        message: `Le numero du série de l'enterprise existant :${company.serialNumber}, merci de saisir un autre numero du série`,
      });
    }

    const facilities = JSON.parse(req.body.facilities || "[]");
    const companyAdmin = await User.findById(enterprise.enterpriseAdmin);
    if (facilities.length > 0) {
      await Promise.all(
        facilities.map(async (facility, index) => {
          if (facility._id) {
            const facilityExist = await Facility.findById(facility._id);
            if (facilityExist) {
              facilityExist.name = facility.facilityName;
              facilityExist.type = facility.facilityType;
              facilityExist.serialNumber = facility.facilitySerialNumber;
              facilityExist.email = facility.facilityEmail;
              facilityExist.city = facility.facilityCity;
              facilityExist.country = facility.facilityCountry;
              facilityExist.phone = facility.facilityPhone;
              facilityExist.physiqualAddress = facility.facilityPhysiqualAddress;
              facilityExist.postCode = facility.facilityPostCode;
              facilityExist.secondaryPhone = facility.facilitySecondaryPhone;
              facilityExist.siteWeb = facility.facilitySiteWeb;
              if (files && files["facility.logo"] && files["facility.logo"][index]) {
                if (facilityExist.logoUrl) {
                  deleteFiles([path.join(process.env.UPLOADS_FOLDER, facilityExist.logoUrl)]);
                  deleteFiles([path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`, "images", facilityExist.logoUrl)]);
                }
                facilityExist.logoUrl = files["facility.logo"][index].filename;
                const sourceFilePath = files["facility.logo"][index].path;
                const destinationFilePath = path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`, "images", facilityExist.logoUrl);
                fs.copyFileSync(sourceFilePath, destinationFilePath);
              }
              await facilityExist.save();
            }
          } else {

            const newFacility = new Facility({
              name: facility.facilityName,
              type: facility.facilityType,
              serialNumber: facility.facilitySerialNumber,
              enterpriseId: enterprise._id,
              users: [enterprise.enterpriseAdmin],
              email: facility.facilityEmail,
              city: facility.facilityCity,
              country: facility.facilityCountry,
              logoUrl: files && files['facility.logo'] && files['facility.logo'][index].filename,
              phone: facility.facilityPhone,
              physiqualAddress: facility.facilityPhysiqualAddress,
              postCode: facility.facilityPostCode,
              secondaryPhone: facility.facilitySecondaryPhone,
              siteWeb: facility.facilitySiteWeb
            });

            const facilityResult = await newFacility.save();
            const sourceFilePath = files["facility.logo"]?.[index]?.path;
            if (facilityResult.logoUrl) {
              const destinationFilePath = path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`, "images", facilityResult.logoUrl);
              fs.copyFileSync(sourceFilePath, destinationFilePath);
            }
            facilities.push(facilityResult);
            if (facilityResult.type === "faculty") {
              const scholarityConfig = new ScholarityConfigModels.UniversityScholarityConfig({
                facilityId: facilityResult._id,
                enterpriseId: enterprise._id,
              });
              await scholarityConfig.save();
              newFacility.scholarityConfigId = scholarityConfig._id;
              await newFacility.save();
            }
            if (facilityResult.type === "centreDeFormation") {
              const scholarityConfig = new ScholarityConfigModels.CenterFormationConfig({
                facilityId: facilityResult._id,
                enterpriseId: enterprise._id,
              });
              await scholarityConfig.save();
              newFacility.scholarityConfigId = scholarityConfig._id;
              await newFacility.save();
            }

            if (facilityResult.type === "lycee") {
              const scholarityConfig = new ScholarityConfigModels.LyceeConfig({
                facilityId: facilityResult._id,
                enterpriseId: enterprise._id,
              });
              await scholarityConfig.save();
              newFacility.scholarityConfigId = scholarityConfig._id;
              await newFacility.save();
            }
            if (facilityResult.type === "college") {
              const scholarityConfig = new ScholarityConfigModels.CollegeConfig({
                facilityId: facilityResult._id,
                enterpriseId: enterprise._id,
              });
              await scholarityConfig.save();
              newFacility.scholarityConfigId = scholarityConfig._id;
              await newFacility.save();
            }
            enterprise.facilities.push(newFacility._id);
            companyAdmin.ownedFacilities.push(newFacility._id);
          }
        })
      );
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
        users: [enterprise.enterpriseAdmin],
      });
      const facilityResult = await facilityToAdd.save();
      facilities.push(facilityResult);
      if (facilityResult.type === "faculty") {
        const scholarityConfig = new ScholarityConfigModels.UniversityScholarityConfig({
          facilityId: facilityResult._id,
          enterpriseId: enterprise._id,
        });
        await scholarityConfig.save();
        facilityToAdd.scholarityConfigId = scholarityConfig._id;
        await facilityToAdd.save();
      }
      if (facilityResult.type === "centreDeFormation") {
        const scholarityConfig = new ScholarityConfigModels.CenterFormationConfig({
          facilityId: facilityResult._id,
          enterpriseId: enterprise._id,
        });
        await scholarityConfig.save();
        facilityToAdd.scholarityConfigId = scholarityConfig._id;
        await facilityToAdd.save();
      }
      if (facilityResult.type === "lycee") {
        const scholarityConfig = new ScholarityConfigModels.LyceeConfig({
          facilityId: facilityResult._id,
          enterpriseId: enterprise._id,
        }); 
        await scholarityConfig.save();
        facilityToAdd.scholarityConfigId = scholarityConfig._id;
        await facilityToAdd.save();
      }
      if (facilityResult.type === "college") { 
        const scholarityConfig = new ScholarityConfigModels.CollegeConfig({
          facilityId: facilityResult._id,
          enterpriseId: enterprise._id,
        }); 
        await scholarityConfig.save();
        facilityToAdd.scholarityConfigId = scholarityConfig._id;
        await facilityToAdd.save();
      }
      enterprise.facilities.push(facilityToAdd._id);
      companyAdmin.ownedFacilities.push(facilityToAdd._id);
    }

    const enterpriseFileSet = new Set(enterprise.files);
    for (const filename of filesToDelete) {
      if (!enterpriseFileSet.has(filename)) continue;
      deleteFiles([path.join(process.env.UPLOADS_FOLDER, filename)]);
      deleteFiles([path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`, "storage", filename)]);
      enterprise.files.pull(filename);
    }
    await enterprise.save();
    await companyAdmin.save();

    const updatedFields = {
      ...company,
    };

    const logoUrlToDelete = updatedFields.logoUrlToDelete;

    if (logoUrlToDelete) {
      deleteFiles(path.join(process.env.UPLOADS_FOLDER, logoUrlToDelete));
      deleteFiles("files", `enterprise-${enterprise._id}`, "images", logoUrlToDelete);
      updatedFields.logoUrl = "default-enterprise-icon.jpg";
      enterprise.logoUrl = "default-enterprise-icon.jpg";
      await enterprise.save();
    }
    if (files && files["company.logo"]) {
      // deleteFiles([path.join(process.env.UPLOADS_FOLDER, enterprise.logoUrl)]);
      // deleteFiles([path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`, "images", enterprise.logoUrl)]);
      // updatedFields.logoUrl = files["company.logo"][0].filename;

      // Delete old logo files from both locations
      deleteFiles([path.join(process.env.UPLOADS_FOLDER, enterprise.logoUrl)]);
      deleteFiles([path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`, "images", enterprise.logoUrl)]);

      // Copy new logo file to both locations
      updatedFields.logoUrl = files["company.logo"][0].filename;
      const sourceFilePath = files["company.logo"][0].path;
      const destinationFilePath = path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`, "images", updatedFields.logoUrl);
      fs.copyFileSync(sourceFilePath, destinationFilePath);

      // Update enterprise with new logoUrl
      enterprise.logoUrl = updatedFields.logoUrl;
      await enterprise.save();
    }

    if (files && files["company.files"]) {
      for (const file of files["company.files"]) {
        const sourceFilePath = file.path;
        const destinationDirectory = path.join(process.env.UPLOADS_FOLDER, `enterprise-${enterprise._id}`, "storage");
        const destinationFilePath = path.join(destinationDirectory, file.filename);
        fs.copyFileSync(sourceFilePath, destinationFilePath);
        enterprise.files.push(file.filename);
      }
      await enterprise.save();
    }

    const cacheUpdates = [];
    if ("email" in company) cacheUpdates.push({ oldKey: enterprise.email.toLowerCase(), newKey: company.email.toLowerCase() });
    if ("serialNumber" in company) cacheUpdates.push({ oldKey: enterprise.serialNumber, newKey: company.serialNumber });
    if ("name" in company) cacheUpdates.push({ oldKey: enterprise.name.toLowerCase(), newKey: company.name.toLowerCase() });

    const updatedEnterprise = await Enterprise.findByIdAndUpdate(req.params.id, updatedFields, { new: true });

    cacheUpdate("REPLACE", cacheUpdates);

    res.status(200).json({ message: "enterprise updated successfully", updatedEnterprise });
  } catch (error) {
    console.log(error);
    if (error.code === 11000) {
      deleteFiles(newFiles);
      return res.status(400).json({ message: `Ce numéro de série : ${error.keyValue.serialNumber} de l'etablissement est déja utilise` });
    }
    deleteFiles(newFiles);
    return res.status(500).json({ message: "Internal server error" });
  }
};
