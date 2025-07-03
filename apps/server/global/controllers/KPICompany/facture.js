const moment = require("moment");
const Facture = require("../../models/Facture");
const Devis = require("../../models/Devis");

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
exports.getCountsFacturesAndDevis = async (req, res) => {
    try {
      const user = req.user;
  
      if (!user) {
        return res.status(400).json({ message: "User not authenticated" });
      }
  
      // Define time ranges
      const startOfYear = moment().startOf("year").toDate();
      const endOfYear = moment().endOf("year").toDate();
      const startOfMonth = moment().startOf("month").toDate();
      const endOfMonth = moment().endOf("month").toDate();
  
      // FACTURES COUNT
      const [facturesYear, facturesMonth] = await Promise.all([
        Facture.countDocuments({
          createdAt: { $gte: startOfYear, $lte: endOfYear },
          createdBy: user._id,
        }),
        Facture.countDocuments({
          createdAt: { $gte: startOfMonth, $lte: endOfMonth },
          createdBy: user._id,
        }),
      ]);
  
        // DEVIS COUNT - More efficient query that filters in database
    const [devisYear, devisMonth] = await Promise.all([
        Devis.countDocuments({
          createdAt: { $gte: startOfYear, $lte: endOfYear },
          "enterpriseId._id": user.enterpriseId, // Match the nested _id field
        }),
        Devis.countDocuments({
          createdAt: { $gte: startOfMonth, $lte: endOfMonth },
          "enterpriseId._id": user.enterpriseId,
        }),
      ]);
      // Send combined response
      res.status(200).json({
        factures: {
          year: facturesYear,
          month: facturesMonth,
        },
        devis: {
          year: devisYear,
          month: devisMonth,
        },
      });
    } catch (error) {
      console.error("Error in getCountsFacturesAndDevis:", error);
      res.status(500).json({ message: "Internal Server Error", error: error.message });
    }
  };