// const { default: mongoose } = require("mongoose");
// const Facture = require("../../models/Facture");
// const moment = require("moment");
const { calculAllGainDeCommercial, calculAllGainDeCommercials, calculAllGainDeCommercialsMonthly, calculGainForSpecificMonth, calculAllGainMonthlyForCommercial, calculGainForSpecificMonthForCommercial } = require("../../../utils/function");
//soit pour company-admin ou commercial
exports.getAllGainDeCommercial = async (req, res)=>{
    
    try{
        const commercialAllGain = await calculAllGainDeCommercial(req.params.id);

        res.status(200).send(commercialAllGain)

    }catch(err){
        res.status(500).send("Internal Server Error");
    }
}

exports.getAllGainDeCommercials = async (req, res) => {
    try {
        const response = await calculAllGainDeCommercials();

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getAllGainDeCommercialsMonthly = async (req, res) => {
    try {
        const response = await calculAllGainDeCommercialsMonthly();

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getGainForSpecificMonth = async (req, res) => {
    try {
        const gainsPerDay = await calculGainForSpecificMonth(req.params.month);

        // Send the gains per day as response
        res.status(200).json(gainsPerDay);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};


exports.getAllGainMonthlyForCommercial = async (req, res) => {
    try {
        const response = await calculAllGainMonthlyForCommercial(req.params.createdBy)

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getGainForSpecificMonthForCommercial = async (req, res) => {
    try {
        const gainsPerDay = await calculGainForSpecificMonthForCommercial(req.params.month, req.params.createdBy);

        // Send the gains per day as response
        res.status(200).json(gainsPerDay);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};
