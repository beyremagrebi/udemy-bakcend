const fs = require("fs")
const path = require("path")
const User = require("../../models/User.js")
const Enterprise = require("../../models/Enterprise.js")
const InvoicesConfig = require("../../models/InvoicesConfig.js")
const Licence = require("../../models/Licence.js")
const { enterpriseValidator } = require("../../../utils/inputValidators.js")
const { deleteFiles } = require("../../../utils/fileUtils.js")
const { cacheUpdate, cacheHas } = require("../cacheController.js")
const { emailRegEx, userNameRegEx } = require("../../../utils/regular-expressions.js")
const Facility = require("../../models/Facility.js")
const ScholarityConfigModels = require("../../models/ScholarityConfig.js")
const Devis = require("../invoices/Devis.js")
require("../user/userHelper.js")
const { generateUniqueNumber } = require("../user/userHelper.js")

//------------------------------------------------------------------------------------------------------------------------------------
// POST /api/add-enterprise
module.exports = async (req, res) => {
  let newEnterprise
  let enterpriseAdmin
  let invoicesConfig
  let licence
  const facilities = []
  const filesPaths = {} // needs to be visible for both the try and catch blocks
  try {
    // guard: authorization part
    const adminId = req.user["_id"]
    const admin = await User.findById(adminId)
    const company = JSON.parse(req.body.company)
    const companyAdmin = JSON.parse(req.body.companyAdmin)
    const files = req.files

    delete company.logoUrl
    delete company.files
    delete companyAdmin.imageUrl
    delete companyAdmin.files

    for (const key in files) {
      filesPaths[key] = files[key].map((file) => file.path)
    }
    console.log("files", files["facility.logo"])

    // guard: return error response if the enterprise or the company admin information are invalid
    const isCompanyValid = enterpriseValidator(company.name, company.serialNumber, company.email, company.phone)
    const isCompAdminValid =
      emailRegEx.test(companyAdmin.email) &&
      userNameRegEx.test(companyAdmin.firstName) &&
      userNameRegEx.test(companyAdmin.lastName) // update me when the user validator are ready
    if (!isCompanyValid || !isCompAdminValid) {
      deleteFiles(filesPaths)
      const response = { message: "invalid inputs" }
      if (!isCompanyValid) response.company = company
      if (!isCompAdminValid) response.companyAdmin = companyAdmin
      return res.status(400).json(response)
    }

    // guard: check - from cache - for duplicates in unique fields (serialNumber and email)
    if (
      cacheHas(company.serialNumber) ||
      cacheHas(company.email.toLowerCase()) ||
      cacheHas(companyAdmin.email.toLowerCase()) ||
      cacheHas(company.name.toLowerCase())
    ) {
      const response = { message: "duplicate inputs" }
      if (cacheHas(company.email.toLowerCase())) response["company.email"] = company.email
      if (cacheHas(company.serialNumber)) response["company.serialNumber"] = company.serialNumber
      if (cacheHas(company.name)) response["company.name"] = company.name
      if (cacheHas(companyAdmin.email.toLowerCase())) response["companyAdmin.email"] = companyAdmin.email
      return res.status(400).json(response)
    }

    // new enterprise creation part ...
    newEnterprise = await Enterprise.create({
      logoUrl: files && files["company.logo"] && files["company.logo"][0].filename,
      files: files && files["company.files"] && files["company.files"].map((file) => file.filename),
      addedBy: adminId,
      ...company,
    })

    // create the company admin user
    enterpriseAdmin = new User({
      ...companyAdmin,
      enterprise: newEnterprise._id,
      imageUrl: files && files["companyAdmin.image"] && files["companyAdmin.image"][0].filename,
      password: "",
      role: "company-admin",
      files: files && files["companyAdmin.files"] && files["companyAdmin.files"].map((file) => file.filename),
      uniqueNumber: await generateUniqueNumber(),
    })
    await enterpriseAdmin.save()

    // create the enterprise invoices config part
    invoicesConfig = new InvoicesConfig({ enterpriseId: newEnterprise._id })
    await invoicesConfig.save()
    newEnterprise.invoicesConfigId = invoicesConfig._id

    // generate the enterprise licence use of the platform
    licence = new Licence({
      enterpriseId: newEnterprise._id,
      activePeriods: [
        {
          startAt: Math.floor(Date.now() / 1000),
          endAt: Math.floor(Date.now() / 1000) + 6 * 30 * 24 * 60 * 60,
        },
      ],
    })
    await licence.save()
    newEnterprise.licenceId = licence._id

    console.log("filesAdd", files["facility.logo"] && files["facility.logo"])

    //--------------------------------------------------------------------------- Start facility part
    const facilitiesToSave = []
    const facilitiesToInsert = JSON.parse(req.body.facility)
    if (facilitiesToInsert.length > 0) {
      for (const [index, facility] of facilitiesToInsert.entries()) {
        const newFacility = new Facility({
          name: facility.facilityName,
          type: facility.facilityType,
          serialNumber: facility.facilitySerialNumber,
          enterpriseId: newEnterprise._id,
          users: [enterpriseAdmin._id],
          email: facility.facilityEmail,
          city: facility.facilityCity,
          country: facility.facilityCountry,
          logoUrl: files && files["facility.logo"] && files["facility.logo"][index].filename,
          phone: facility.facilityPhone,
          physiqualAddress: facility.facilityPhysiqualAddress,
          postCode: facility.facilityPostCode,
          secondaryPhone: facility.facilitySecondaryPhone,
          siteWeb: facility.facilitySiteWeb,
        })
        facilitiesToSave.push(newFacility)
        const facilityResult = await newFacility.save()
        facilities.push(facilityResult)

        if (facilityResult.type === "faculty") {
          //create scholarity config
          const scholarityConfig = new ScholarityConfigModels.UniversityScholarityConfig({
            facilityId: facilityResult._id,
            enterpriseId: newEnterprise._id,
          })
          await scholarityConfig.save()
          newFacility.scholarityConfigId = scholarityConfig._id
          await newFacility.save()
        }
        if (facilityResult.type === "centreDeFormation") {
          //create scholarity config
          const scholarityConfig = new ScholarityConfigModels.CenterFormationConfig({
            facilityId: facilityResult._id,
            enterpriseId: newEnterprise._id,
          })
          await scholarityConfig.save()
          newFacility.scholarityConfigId = scholarityConfig._id
          await newFacility.save()
        }
        if (facilityResult.type === "lycee") {
          //create scholarity config
          const scholarityConfig = new ScholarityConfigModels.LyceeConfig({
            facilityId: facilityResult._id,
            enterpriseId: newEnterprise._id,
          })
          await scholarityConfig.save()
          newFacility.scholarityConfigId = scholarityConfig._id
          await newFacility.save()
        }
      if (facilityResult.type === "lms") {
          //create scholarity config
          const scholarityConfig = new ScholarityConfigModels.lmsConfig({
            facilityId: facilityResult._id,
            enterpriseId: newEnterprise._id,
          })
          await scholarityConfig.save()
          newFacility.scholarityConfigId = scholarityConfig._id
          await newFacility.save()
        }
        if (facilityResult.type === "college") {
          //create scholarity config
          const scholarityConfig = new ScholarityConfigModels.CollegeConfig({
            facilityId: facilityResult._id,
            enterpriseId: newEnterprise._id,
          })
          await scholarityConfig.save()
          newFacility.scholarityConfigId = scholarityConfig._id
          await newFacility.save()
        }
        newEnterprise.facilities.push(newFacility._id)
      }
      // Update the enterprise and admin with the new facility IDs
      await newEnterprise.save()
      enterpriseAdmin.ownedFacilities.push(...facilities.map((facility) => facility._id))
      await enterpriseAdmin.save()
    } else {
      return res.status(400).json({ message: "You should be have a facility" })
    }
    //---------------------------------------------------------------------------End facility part

    // assign relation between documents part...
    admin.addedEnterprises.push(newEnterprise._id)
    await admin.save()
    newEnterprise.enterpriseAdmin = enterpriseAdmin._id
    newEnterprise.save()

    // await createChangePasswordLink(enterpriseAdmin._id)
    delete enterpriseAdmin.password

    fs.mkdirSync(path.join(process.env.UPLOADS_FOLDER, `enterprise-${newEnterprise._id}`, "invoices"), {
      recursive: true,
    }) // invoices folder
    fs.mkdirSync(path.join(process.env.UPLOADS_FOLDER, `enterprise-${newEnterprise._id}`, "images"), {
      recursive: true,
    }) // images folder
    fs.mkdirSync(path.join(process.env.UPLOADS_FOLDER, `enterprise-${newEnterprise._id}`, "storage"), {
      recursive: true,
    })

    for (const facility of facilitiesToSave) {
      const filesCategories = {
        images: [newEnterprise.logoUrl, enterpriseAdmin.imageUrl, facility.logoUrl],
        otherFiles: [...newEnterprise.files, ...enterpriseAdmin.files],
      }
      // copy them instead of moving them for the momment
      for (const key in filesCategories) {
        const fileNames = filesCategories[key]
        for (const fileName of fileNames) {
          if (fileName === "default-enterprise-icon.jpg" || fileName === "default-avatar-icon.jpg") {
            fs.copyFileSync(
              path.join("public", "static", "img", fileName),
              path.join(
                process.env.UPLOADS_FOLDER,
                `enterprise-${newEnterprise._id}`,
                key === "images" ? "images" : "storage",
                fileName,
              ),
            )
          } else {
            try {
              fs.copyFileSync(
                path.join(process.env.UPLOADS_FOLDER, fileName),
                path.join(
                  process.env.UPLOADS_FOLDER,
                  `enterprise-${newEnterprise._id}`,
                  key === "images" ? "images" : "storage",
                  fileName,
                ),
              )
            } catch (error) {
              console.log(error)
            }
          }
        }
      }
    }

    // Remove the original uploaded files from the root uploads folder after copying
    deleteFiles(filesPaths)

    // cache sync...
    cacheUpdate("ADD", [
      { key: newEnterprise.email },
      { key: newEnterprise.serialNumber },
      { key: enterpriseAdmin.email.toLowerCase() },
      { key: newEnterprise.name.toLowerCase() },
    ])

    // Devis part
    let numeration
    const language = "FR" // FR or EN
    const currentYear = new Date().getFullYear()
    if (currentYear > invoicesConfig.numbering.counterYear) {
      // reset the counters if the current year !== (InvoicesConfig -> numbering -> counterYear)
      invoicesConfig.numbering.devisCounter = 0
      invoicesConfig.numbering.factureCounter = 0
      invoicesConfig.numbering.bonCommandeCounter = 0
      invoicesConfig.numbering.inscriptionCounter = 0
      invoicesConfig.numbering.counterYear = currentYear
      await invoicesConfig.save()
    }
    const number = String(invoicesConfig.numbering.devisCmpStart + invoicesConfig.numbering.devisCounter) // source: database -> InvoicesConfig -> numbering... ( devisCmpStart + devisCounter )
    const leadingZeros =
      invoicesConfig.numbering.minCmpDigits - number.length > 0
        ? invoicesConfig.numbering.minCmpDigits - number.length
        : 0
    numeration = "D" + String(currentYear).slice(-2) + "0".repeat(leadingZeros) + number

    const image = {
      path: path.join(process.env.UPLOADS_FOLDER, `enterprise-${newEnterprise._id}`, "images", newEnterprise.logoUrl),
      name: newEnterprise.logoUrl,
    }
    const noneTvaTxt = invoicesConfig.general[language == "FR" ? "noneTvaFRText" : "noneTvaENText"] // source: database -> InvoicesConfig -> general -> (noneTvaENText || noneTvaFRText)
    const theme = { ...invoicesConfig.theme } // source: database -> InvoicesConfig -> theme
    const showSignBlock = invoicesConfig.devisPreferences.showSignBlock
    const allowedTVAs = invoicesConfig.tva.map(({ value }) => value) // source: database -> InvoicesConfig -> tva
    // const etat = invoice
    const newDevie = new Devis({
      numeration,
      theme,
      showSignBlock,
      allowedTVAs,
      image,
      noneTvaTxt,
      transmitter: {
        name: req.user.lastName + " " + req.user.firstName,
        contact: req.user.phoneNumber,
        address: req.user.address || "",
        country: req.user.country || "",
        email: req.user.email,
      },
      recipient: {
        name: newEnterprise.name,
        address: newEnterprise.physiqualAddress || "",
        country: newEnterprise.country || "",
        phone: newEnterprise.phone || "",
        webSite: newEnterprise.siteWeb || "",
        email: newEnterprise.email,
        tvaNumber: "-",
        activityCode: "-",
        enterpriseNumber: "-",
      },
      introTxt: "",
      currency: "DT",
      purshes: [
        {
          quantity: 1,
          unitPriceHT: -8331997978.32,
          tva: 0,
          discount: 0,
          description: "",
          applyTva: true,
          totalHT: -8331997978.32,
          totalTTC: -8331997978.32,
          tvaName: "Aucun TVA : (0%)",
        },
      ],
      showNoneTvaMsg: false,
      conditions: {
        paymentTerm: "30 jours fin de mois",
        paymentMethod: "Prélèvement",
        closingTxt: "",
        devisValidity: 3232,
        generalCondition: "",
        lateInterest: "Pas d'intérêts de retard",
      },
      footerTxt: newEnterprise.description || "",
      generalDiscount: 0,
      coordinates: { userLocation: "", userLongitude: "", userLatitude: "" },
      notes: "",
    })

    const filePath = path.join(
      process.env.UPLOADS_FOLDER,
      `enterprise-${newEnterprise._id}`,
      "invoices",
      `${numeration}.pdf`,
    )
    const devisPdfPath = await newDevie.generatePDF(filePath)
    const result = await newDevie.saveInDB(newEnterprise._id, req.user._id)

    invoicesConfig.numbering.devisCounter += 1
    await invoicesConfig.save()

    setTimeout(async () => {
      await newDevie.sendEmail(devisPdfPath, undefined, "Devis")
    }, 1000)

    return res.status(201).json({
      message: "The new enterprise added successfully",
      data: {
        enterprise: newEnterprise,
        companyAdmin: enterpriseAdmin,
        devis: result,
      },
    })
  } catch (error) {
    console.log(error)
    // clean up ...
    deleteFiles(filesPaths) // Ensure temporary files are deleted on error
    // delete the enterprise files folder in files...
    fs.rm(path.join(process.env.UPLOADS_FOLDER, `enterprise-${newEnterprise._id}`), { recursive: true }, (err) => {
      if (err) console.log(err)
    })
    if (newEnterprise !== undefined) await newEnterprise.deleteOne()
    if (enterpriseAdmin !== undefined) await enterpriseAdmin.deleteOne()
    if (invoicesConfig) await invoicesConfig.deleteOne()
    if (licence) await licence.deleteOne()
    facilities.forEach(async (facility) => {
      await facility.deleteOne()
    })
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: `Ce numéro de série : ${error.keyValue.serialNumber} de l'etablissement est déja utilise` })
    }
    return res.status(500).json({
      message: error.message,
    })
  }
}
