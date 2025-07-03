const { calculeGainCompanyadminYearly, calculeGainCompanyadminMonthly, calculeChargesYearly, calculeChargesMonthly, getMonthlyChiffreAffaire } = require("../../../utils/function");

const Financier = require('../../models/Financier');
const Facture = require('../../models/Facture');

exports.calculeChiffreAffaireYearly = async (req, res) => {
    try {
        const userId = req.user._id;

        // Calculate gains for the current and previous years
        const { totalGainCurrentYear: gainCurrentYear, totalGainPreviousYear: gainPreviousYear } = await calculeGainCompanyadminYearly(userId);

        // Calculate charges for the current and previous years
        const { totalChargesCurrentYear: chargeCurrentYear, totalChargesPreviousYear: chargePreviousYear } = await calculeChargesYearly(userId);

        // Calculate chiffre d'affaires for the current and previous years
        const chiffreAffaireCurrentYear = gainCurrentYear - chargeCurrentYear;
        const chiffreAffairePreviousYear = gainPreviousYear - chargePreviousYear;

        // Send the response
        res.status(200).json({ chiffreAffaireCurrentYear, chiffreAffairePreviousYear });
    } catch (err) {
        console.error("Error in calculeChiffreAffaireYearly:", err);
        res.status(500).send("Internal Server Error: " + err.message);
    }
};

exports.calculeChiffreAffaireMonthly = async (req, res) => {
    try {
        const userId = req.user._id;

        // Calculate gains for the current and previous months
        const { totalGainCurrentMonth: gainCurrentMonth, totalGainPreviousMonth: gainPreviousMonth } = await calculeGainCompanyadminMonthly(userId);

        // Calculate charges for the current and previous months
        const { currentMonth: chargeCurrentMonth, previousMonth: chargePreviousMonth } = await calculeChargesMonthly(userId);

        // Calculate chiffre d'affaires for the current and previous months
        const chiffreAffaireCurrentMonth = gainCurrentMonth - chargeCurrentMonth;
        const chiffreAffairePreviousMonth = gainPreviousMonth - chargePreviousMonth;
        const difference = chiffreAffaireCurrentMonth - chiffreAffairePreviousMonth;

        // Calculate the percentage difference
        const percentageDifference = (difference / Math.abs(chiffreAffairePreviousMonth)) * 100;

        // Determine the sign for displaying percentage
        let sign = '';
        if (difference < 0) {
            sign = '-';
        } else if (difference > 0) {
            sign = '+';
        }
        const roundedPercentageDifference = sign + percentageDifference.toFixed(2) + '%';

        // Send the response
        res.status(200).json({ chiffreAffaireCurrentMonth, chiffreAffairePreviousMonth, percentageDifference:roundedPercentageDifference
          });
    } catch (err) {
        console.error("Error in calculeChiffreAffaireMonthly:", err);
        res.status(500).send("Internal Server Error: " + err.message);
    }
};

const moment = require("moment");
const { default: mongoose } = require("mongoose");

// Helper function to convert French month name to month index
function getMonthIndexFromName(monthName) {
    const months = {
        'janvier': 1, 'février': 2, 'mars': 3, 'avril': 4,
        'mai': 5, 'juin': 6, 'juillet': 7, 'août': 8,
        'septembre': 9, 'octobre': 10, 'novembre': 11, 'décembre': 12
    };
    return months[monthName.toLowerCase()] - 1;
}

// Main function to calculate the Chiffre d'Affaire
exports.getChiffreAffaireForSpecificMonth = async (req, res) => {
    try {
        const userId = req.user._id;
        const { month } = req.params;  // month is expected to be a French month name

        // Get the month index from the month name
        const monthIndex = getMonthIndexFromName(month);
        
        if (monthIndex === undefined) {
            return res.status(400).send("Invalid month name");
        }

        // Calculate gains for the specified month using the correct month index
        const { currentMonth: gainCurrentMonth } = await calculeGainCompanyadminMonthly(userId, monthIndex + 1);

        // Calculate charges for the specified month using the correct month index
        const { currentMonth: chargeCurrentMonth } = await calculeChargesMonthly(userId, monthIndex + 1);

        // Calculate chiffre d'affaires for the specified month
        const chiffreAffaire = gainCurrentMonth - chargeCurrentMonth;

        // Send the response with the calculated chiffre d'affaires
        res.status(200).json({ chiffreAffaire });
    } catch (err) {
        console.error("Error in getChiffreAffaireForSpecificMonth:", err);
        res.status(500).send("Internal Server Error: " + err.message);
    }
};






exports.getChiffreAffaireForYear = async (req, res) => {
    try {
        const currentYear = moment().year();
        const monthlyChiffreAffaire = Array(12).fill(0);

        for (let month = 0; month < 12; month++) {
            const startDate = moment(`${currentYear}-${month + 1}-01`);
            const endDate = moment(startDate).endOf('month');

            // Fetch gains
            const factures = await Facture.find({
                createdBy: req.user._id,
                createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() }
            });
            const totalGainCurrentMonth = factures.reduce((acc, facture) => acc + parseFloat(facture.total[0].value), 0);

            // Fetch charges
            const fixedCharges = await Financier.find({
                type: "Fixed",
                createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() },
                creerPar: req.user._id
            });
            const variableCharges = await Financier.find({
                type: "Variable",
                date: { $gte: startDate.format("YYYY-MM-DD"), $lte: endDate.format("YYYY-MM-DD") },
                creerPar: req.user._id
            });
            const totalChargesCurrentMonth = fixedCharges.reduce((acc, charge) => acc + charge.valeur, 0) + variableCharges.reduce((acc, charge) => acc + charge.valeur, 0);

            // Calculate Chiffre d'Affaire for the current month
            monthlyChiffreAffaire[month] = totalGainCurrentMonth - totalChargesCurrentMonth;
        }

        res.status(200).json(monthlyChiffreAffaire);
    } catch (err) {
        console.error("Error in getChiffreAffaireForYear:", err);
        res.status(500).send("Internal Server Error");
    }
};
exports.getAllChiffreAffaireData = async (req, res) => {
  try {
    const userId = req.user._id;
    const { facilityId } = req.query;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    if (!facilityId) {
      return res.status(400).json({ error: "Missing facilityId" });
    }

    const { totalGainCurrentYear, totalGainPreviousYear } = await calculeGainCompanyadminYearly(userId, facilityId);
    const {
      totalGainCurrentMonth,
      totalGainPreviousMonth,
      percentageDifferenceMonth
    } = await calculeGainCompanyadminMonthly(userId, facilityId);

    // Build monthly chiffre d'affaire (12 months)
    const monthlyChiffreAffaire = await getMonthlyChiffreAffaire(userId, facilityId);

    res.status(200).json({
      chiffreAffaireCurrentYear: totalGainCurrentYear,
      chiffreAffairePreviousYear: totalGainPreviousYear,
      chiffreAffaireCurrentMonth: totalGainCurrentMonth,
      chiffreAffairePreviousMonth: totalGainPreviousMonth,
      percentageDifference: (parseFloat(percentageDifferenceMonth) >= 0 ? "+" : "") + percentageDifferenceMonth,
      monthlyChiffreAffaire
    });
  } catch (error) {
    console.error("Error in getAllGainsCompanyAdmin:", error);
    res.status(500).json({ error: "Internal Server Error" });
  }
  };
  