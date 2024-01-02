const { default: mongoose } = require('mongoose');
const Enterprise = require('../models/Enterprise');
const Facility = require('../models/Facility');
const User = require('../models/User');
const InvoicesConfig = require('../models/InvoicesConfig');


exports.addFacility = async(req,res) =>{
    const {name,type} = req.body;
    try {
        const companyAdmin = req.user;
        if(companyAdmin.role !== "company-admin"){
            return res.status(401).json({message:"Unauthorized"})
        }
        const enterpriseId = companyAdmin.enterprise;
        const enterprise = await Enterprise.findById(enterpriseId);
        if(!enterprise){
            return res.status(404).json({message:"Enterprise not found"})
        }
        //BUGFIX : add the company admin as a user of the facility (array)
        const newFacility = new Facility({
            name,
            type,
            enterpriseId,
            users: [companyAdmin._id]
        });

        const savedFacility = await newFacility.save();
        enterprise.facilities.push(savedFacility._id);
        await enterprise.save();
        //BUGFIX : add the facility to the company admin
        const user = await User.findById(companyAdmin._id);
        user.ownedFacilities.push(savedFacility._id);
        await user.save();


        res.status(201).json(savedFacility);
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}
exports.addFacilities = async(req,res) =>{
    const facilities = req.body;
    try {
        const facilitiesCreated = [];
        for(const facilityData of facilities){
            const enterprises = await Enterprise.findById(facilityData.enterprise);
            if(!enterprises){
                return res.status(404).json({message:"Enterprise not found"})
            }
            const facility = new Facility({
                name:facilityData.name,
                type:facilityData.type,
                enterpriseId:facilityData.enterprise,
                serialNumber:facilityData.serialNumber,
                users:[enterprises.enterpriseAdmin]
            });
            enterprises && enterprises.facilities.push(facility._id);
            enterprises && await enterprises.save();
            facilitiesCreated.push(facility);
            const user = await User.findById(enterprises.enterpriseAdmin);
            user.ownedFacilities.push(facility._id);
            await user.save();
        }
        const savedFacilities = await Facility.insertMany(facilitiesCreated);
        res.status(201).json({message:"Facilities are created successfully"});
    } catch (error) {
        console.log(error);
        res.status(500).json({message:error.message});
    }
}

exports.getFacilities = async(req,res) =>{
    try {
        const facilities = await Facility.find({enterpriseId : req.params.enterpriseId});
        res.status(200).json(facilities)
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}

exports.getFacility = async(req,res) =>{
    const {facilityId} = req.params;
    try {
        const facility = await Facility.findById(facilityId);
        if(!facility){
            return res.status(404).json({message:"facility not found"});
        }
        res.status(200).json(facility);
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}

exports.updateFacility = async(req,res) =>{
    const {facilityId} = req.params;
    try {
        if(!mongoose.isValidObjectId(facilityId)){
            return res.status(400).json({message:"Invalid facility id"})
        }
        const updateFaciliti = await Facility.findByIdAndUpdate(facilityId,{$set:req.body},{new:true});
        res.status(200).json(updateFaciliti)
    } catch (error) {
        if(error.code === 11000){
            return res.status(400).json({message:`Ce numéro de série : ${error.keyValue.serialNumber} de l'etablissement est déja utilise`})
          }
        res.status(500).json({message:error.message});
    }
}
async function deleteCascade(facility) {
  await mongoose.model("Domaine").deleteMany({_id:{$in:facility.domaines}});
  await mongoose.model("departement").deleteMany({_id:{$in:facility.departements}}),
  await mongoose.model("Classe").deleteMany({ _id: { $in: facility.classes } }),
  await mongoose.model("Level").deleteMany({ _id: { $in: facility.levels } }),
  await mongoose.model("Module").deleteMany({ _id: { $in: facility.modules } }),
  await mongoose.model("Salle").deleteMany({ _id: { $in: facility.salles } }),
  await mongoose.model("speciality").deleteMany({ _id: { $in: facility.specialities } }),
  await mongoose.model("Subject").deleteMany({ _id: { $in: facility.subjects } }),
  await mongoose.model("Semester").deleteMany({_id:{$in:facility.semesters}}),
  await mongoose.model("Period").deleteMany({_id:{$in:facility.periods}})
}

exports.deleteFacility = async(req,res) =>{
    const {facilityId} = req.params;
    try {
        const facility = await Facility.findById(facilityId);
        const enterprise = await Enterprise.findById(facility.enterpriseId);
        if(!facility){
            return res.status(404).json({message:"Facility not found"})
        }
        enterprise.facilities.pull(facility._id);
        await enterprise.save();
        await InvoicesConfig.findOneAndDelete(facility.invoicesConfigId);
        await facility.deleteOne();
        await deleteCascade(facility);
        res.status(200).json({message:"Facility deleted successfully"});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}
