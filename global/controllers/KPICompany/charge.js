const Financier = require("../../models/Financier");
const moment = require("moment");
const mongoose = require ('mongoose')
const { calculeChargesYearly, calculeChargesMonthly } = require("../../../utils/function");
exports.ChargeYearlyCompanyAdmin = async (req, res) => {
    try {
        const userId = req.user._id;
          
        // Calculate yearly charges
        const charges = await calculeChargesYearly(userId);

        // Send the response
        res.status(200).json(charges);
    } catch (err) {
        console.error("Error in ChargeYearlyCompanyAdmin:", err);
        res.status(500).send("Internal Server Error: " + err.message);
    }
};

exports.ChargeMonthlyCompanyAdmin = async (req, res) => {
    try {
        const userId = req.user._id;
        // Calculate monthly charges
        const charges = await calculeChargesMonthly(userId);

        // Send the response
        res.status(200).json(charges);
    } catch (err) {
        console.error("Error in ChargeMonthlyCompanyAdmin:", err);
        res.status(500).send("Internal Server Error: " + err.message);
    }
};


exports.getChargeTotalForEveryMonthCurrentYear = async (req, res) => {
    try {
        const dateSysteme = moment();
        const currentYearStart = moment(dateSysteme).startOf('year');
        const currentYearEnd = moment(dateSysteme).endOf('year');
        const monthlyChargesForCompanyAdmin = Array(12).fill(0);

        // Populate user details in both fixed and variable charge queries
        const currentYearDataFixed = await Financier.find({
            type: "Fixed",
            createdAt: { $lte: currentYearEnd.toDate() },
            creerPar: req.user._id
        }).populate('creerPar', 'name email');

        const currentYearDataVariable = await Financier.find({
            type: "Variable",
            date: { $gte: currentYearStart.format("YYYY-MM-DD"), $lte: currentYearEnd.format("YYYY-MM-DD") },
            creerPar: req.user._id
        }).populate('creerPar', 'name email');

        currentYearDataFixed.forEach(donnee => {
            const month = moment(donnee.createdAt).month();
            monthlyChargesForCompanyAdmin[month] += donnee.valeur;
        });
        currentYearDataVariable.forEach(donnee => {
            const month = moment(donnee.date).month();
            monthlyChargesForCompanyAdmin[month] += donnee.valeur;
        });

        res.status(200).json({
            monthlyChargesForCompanyAdmin
        });
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};

exports.getDailyChargesForSpecificMonth = async (req, res) => {
    try {
        const { month } = req.params; // Assume month and possibly year is passed in params
        const userId = req.user._id; // Assuming userId comes from authenticated user session

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).send("Invalid user ID");
        }

        const currentYear = moment().utc().year(); // Use current year in UTC
        const startDate = moment.utc(`${currentYear}-${month}-01`).startOf('month'); // Start of month in UTC
        const endDate = moment.utc(startDate).endOf('month'); // End of month in UTC

        const daysInMonth = endDate.date(); // Get the last date of the month to determine the array size
        const dailyCharges = Array(daysInMonth).fill(0);

        // Retrieve fixed and variable charges for each day of the specified month
        const charges = await Financier.find({
            creerPar: userId,
            $or: [{ type: "Fixed" }, { type: "Variable" }],
            createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() }
        });

        // Calculate total charges for each day of the month
        charges.forEach(charge => {
            const day = moment.utc(charge.createdAt).date() - 1; // Use UTC to determine the day
            const chargeValue = parseFloat(charge.valeur);
            if (!isNaN(chargeValue)) { // Ensure the value is a valid number
                dailyCharges[day] += chargeValue; // Add the charge to the corresponding day
            }
        });

        res.status(200).json(dailyCharges);
    } catch (err) {
        console.error("Error in getDailyChargesForSpecificMonth:", err);
        res.status(500).send("Internal Server Error");
    }
};

exports.getChargeForEveryMonthOfYear = async (req, res) => {
    try {
        // Get the current year
        const currentYear = moment().year();

        // Initialize an array to store the total charges for each month of the year
        const chargesPerMonth = Array(12).fill(0);

        // Loop through each month of the current year
        for (let month = 0; month < 12; month++) {
            // Define the start and end dates for the current month
            const startDate = moment(`${currentYear}-${month + 1}-01`);
            const endDate = moment(startDate).endOf('month');

            // Retrieve fixed charges created by the currently authenticated user for the selected month
            const fixedCharges = await Financier.find({
                type: "Fixed",
                createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() },
                creerPar: req.user._id
            });

            // Retrieve variable charges created by the currently authenticated user for the selected month
            const variableCharges = await Financier.find({
                type: "Variable",
                date: { $gte: startDate.format("YYYY-MM-DD"), $lte: endDate.format("YYYY-MM-DD") },
                creerPar: req.user._id
            });

            // Calculate total charges for the current month
            const totalChargesCurrentMonth = fixedCharges.reduce((acc, charge) => acc + charge.valeur, 0) +
                                              variableCharges.reduce((acc, charge) => acc + charge.valeur, 0);

            // Store the total charges for the current month in the array
            chargesPerMonth[month] = totalChargesCurrentMonth;
        }

        // Send the total charges per month as the response
        res.status(200).json(chargesPerMonth);
    } catch (err) {
        console.error("Error in getChargeForEveryMonthOfYear:", err);
        res.status(500).send("Internal Server Error");
    }
};

