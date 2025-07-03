const mongoose  = require("mongoose");
const Facture = require("../../models/Facture");
const moment = require("moment");
const { calculeGainCompanyadminYearly, calculeGainCompanyadminMonthly } = require("../../../utils/function");
exports.getallGainCompanyAdmin = async (req, res) => {
    try {
        const userID = req.user._id; 
        const yearlyGain = await calculeGainCompanyadminYearly(userID);

        res.status(200).json(yearlyGain);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};


exports.getALLGainMonthlyCompanyAdmin = async (req, res) => {
    try {
        const userID = req.user._id; 

        const monthlyGain = await calculeGainCompanyadminMonthly(userID);
        res.status(200).json(monthlyGain);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
exports.getDailyGainsForSpecificMonth = async (req, res) => {
    try {
        const { month } = req.params;
        const userId = req.user._id;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).send("Invalid user ID");
        }

        const currentYear = moment().utc().year(); // Use current year in UTC
        const startDate = moment.utc(`${currentYear}-${month}-01`).startOf('month'); // Start of month in UTC
        const endDate = moment.utc(startDate).endOf('month'); // End of month in UTC

        const gainsPerDay = Array(endDate.date()).fill(0);

        const factures = await Facture.find({
            createdBy: userId,
            createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() }
        });

        factures.forEach(facture => {
            const day = moment.utc(facture.createdAt).date() - 1; // Use UTC to determine the day
            if (facture.total && facture.total.length > 0 && facture.total[0].value) {
                let gainValue = parseFloat(facture.total[0].value.replace(/[^\d.-]/g, ''));
                if (!isNaN(gainValue)) {
                    gainsPerDay[day] += gainValue;
                }
            }
        });

        res.status(200).json(gainsPerDay);
    } catch (err) {
        console.error("Error in getDailyGainsForSpecificMonth:", err);
        res.status(500).send("Internal Server Error");
    }
};

exports.getGainForYearlyCompanyAdmin = async (req, res) => {
    try {
        // Get the current year
        const currentYear = moment().year();

        // Initialize an array to store the total gain for each month of the year
        const gainsPerMonth = Array(12).fill(0);

        // Loop through each month of the current year
        for (let month = 0; month < 12; month++) {
            // Define the start and end dates for the current month
            const startDate = moment(`${currentYear}-${month + 1}-01`);
            const endDate = moment(startDate).endOf('month');

            // Retrieve factures created by the currently authenticated user for the selected month
            const factures = await Facture.find({
                createdBy: req.user._id,
                createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() }
            });

            // Calculate total gain for the current month
            let totalGainCurrentMonth = 0;
            factures.forEach((facture) => {
                if (facture.total && facture.total.length > 0) {
                    totalGainCurrentMonth += parseFloat(facture.total[0].value);
                }
            });

            // Store the total gain for the current month in the array
            gainsPerMonth[month] = totalGainCurrentMonth;
        }

        // Send the gains per month as the response
        res.status(200).json(gainsPerMonth);
    } catch (err) {
        console.error("Error in getGainForYearlyCompanyAdmin:", err);
        res.status(500).send("Internal Server Error");
    }
};
exports.getAllGainsCompanyAdmin = async (req, res) => {
    try {
        const userId = req.user._id;
        const { month } = req.query;
    
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(400).json({ error: "Invalid user ID" });
        }
    
        // 1. Yearly gain
        const yearlyGain = await calculeGainCompanyadminYearly(userId);
    
        // 2. Monthly gain
        const monthlyGain = await calculeGainCompanyadminMonthly(userId);
    
        // 3. Daily gains for a specific month
        const currentYear = moment().utc().year();
    
        let selectedMonthIndex;
        if (month) {
          const parsed = moment().month(month); // supports "February" or "2"
          if (!parsed.isValid()) {
            return res.status(400).json({ error: "Invalid month format" });
          }
          selectedMonthIndex = parsed.month(); // 0-based
        } else {
          selectedMonthIndex = moment().utc().month(); // mois courant
        }
    
        const startDate = moment.utc().year(currentYear).month(selectedMonthIndex).startOf("month");
        const endDate = moment.utc(startDate).endOf("month");
        const daysInMonth = endDate.date();
    
        const gainsPerDay = Array(daysInMonth).fill(0);
    
        const dailyFactures = await Facture.find({
          createdBy: userId,
          createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() },
        });
    
        dailyFactures.forEach((facture) => {
          const day = moment.utc(facture.createdAt).date() - 1;
          if (facture.total && facture.total.length > 0 && facture.total[0].value) {
            const gainValue = parseFloat(facture.total[0].value.replace(/[^\d.-]/g, ""));
            if (!isNaN(gainValue)) {
              gainsPerDay[day] += gainValue;
            }
          }
        });
    
        // 4. Gains per month in the current year
        const gainsPerMonth = Array(12).fill(0);
        for (let m = 0; m < 12; m++) {
          const monthStart = moment().utc().year(currentYear).month(m).startOf("month");
          const monthEnd = moment(monthStart).endOf("month");
    
          const monthlyFactures = await Facture.find({
            createdBy: userId,
            createdAt: { $gte: monthStart.toDate(), $lte: monthEnd.toDate() },
          });
    
          let totalGain = 0;
          monthlyFactures.forEach((facture) => {
            if (facture.total && facture.total.length > 0 && facture.total[0].value) {
              const gain = parseFloat(facture.total[0].value.replace(/[^\d.-]/g, ""));
              if (!isNaN(gain)) {
                totalGain += gain;
              }
            }
          });
    
          gainsPerMonth[m] = totalGain;
        }
    
        // Final response
        res.status(200).json({
          yearlyGain,
          monthlyGain,
          gainsPerDay,
          gainsPerMonth,
        });
      } catch (error) {
        console.error("Error in getAllGainsCompanyAdmin:", error);
        res.status(500).json({ error: "Internal Server Error" });
      }
  };
  