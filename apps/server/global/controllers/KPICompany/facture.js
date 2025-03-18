const moment = require("moment");
const Facture = require("../../models/Facture");

exports.getFacturesCountCurrentYear = async (req, res) => {
    try {
        // Define the time span for the current year
        const startOfYear = moment().startOf('year').toDate();
        const endOfYear = moment().endOf('year').toDate();

        // Fetch factures for the current year that belong to the user's enterprise
        const factures = await Facture.find({
            createdAt: { $gte: startOfYear, $lte: endOfYear },
            createdBy: req.user  
        });

        // Count the factures
        const countFacturesCurrentYear = factures.length;

        // Send the count as the response
        res.status(200).send({
            count: countFacturesCurrentYear
        });
    } catch (err) {
        res.status(500).send({ message: "Internal Server Error", error: err.message });
    }
};

exports.getFacturesCountCurrentMonth = async (req, res) => {
    try {
        // Define the time span for the current month
        const startOfMonth = moment().startOf('month').toDate();
        const endOfMonth = moment().endOf('month').toDate();

        // Fetch factures for the current month that belong to the user's enterprise
        const factures = await Facture.find({
            createdAt: { $gte: startOfMonth, $lte: endOfMonth },
            createdBy: req.user  // Filter by enterprise ID
        });

        // Count the factures
        const countFacturesCurrentMonth = factures.length;

        // Send the count as the response
        res.status(200).send({
            count: countFacturesCurrentMonth
        });
    } catch (err) {
        res.status(500).send({ message: "Internal Server Error", error: err.message });
    }
};
