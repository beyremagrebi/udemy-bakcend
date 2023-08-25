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

        // Test-me-----------------------------------------------------------------------------------------
        const invoicesConfig = new InvoicesConfig({ enterpriseId, facilityId: newFacility._id });      //--
        await invoicesConfig.save();                                                                   //--
        newFacility.invoicesConfigId = invoicesConfig._id;                                             //--
        //-------------------------------------------------------------------------------------------------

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
        res.status(500).json({message:error.message});
    }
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
        res.status(200).json({message:"Facility deleted successfully"});
    } catch (error) {
        res.status(500).json({message:error.message});
    }
}