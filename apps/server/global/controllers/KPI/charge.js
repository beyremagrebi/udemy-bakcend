// const Financier = require("../../models/Financier");
// const moment = require("moment");
const {calculChargeTotalForYear, calculCurrentMonthCharge, calculChargeTotalForEveryMonthCurrentYear, calculChargeForSpecificMonth } = require("../../../utils/function");
exports.getChargeTotalForYear = async (req, res) => {
    try {
        const response = await calculChargeTotalForYear()
        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getCurrentMonthCharge = async (req, res) => {
    try {
        
        const response = await calculCurrentMonthCharge()
        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};


exports.getChargeTotalForEveryMonthCurrentYear = async (req, res) => {
    try {
        const response = await calculChargeTotalForEveryMonthCurrentYear();

        // Send response
        res.status(200).send(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getChargeForSpecificMonth = async (req, res) => {
    try {
        const response = await calculChargeForSpecificMonth(req.params.month);
        
        // Send the charges per day as response
        res.status(200).json(response);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};



