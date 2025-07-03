const Financier = require("../../models/Financier");
const moment = require("moment");
const mongoose = require("mongoose");
const { calculeChargesYearly, calculeChargesMonthly } = require("../../../utils/function");

exports.ChargeYearlyCompanyAdmin = async (req, res) => {
    try {
        console.log("fdfdfdfdfdf",req.user)
        const userId = req.user.facilityInfo.scholarityConfigId;
        const charges = await calculeChargesYearly(userId);
        console.log("charges",charges)
        res.status(200).json(charges);
    } catch (err) {
        console.error("Error in ChargeYearlyCompanyAdmin:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.ChargeMonthlyCompanyAdmin = async (req, res) => {
    try {
        const userId = req.user._id;
        const charges = await calculeChargesMonthly(userId);
        console.log("charges",charges)
        res.status(200).json(charges);
    } catch (err) {
        console.error("Error in ChargeMonthlyCompanyAdmin:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.getChargeTotalForEveryMonthCurrentYear = async (req, res) => {
    try {
        const userId = req.user._id;
        const currentYear = moment().year();
        const chargesPerMonth = Array(12).fill(0);

        const charges = await Financier.find({
            creerPar: userId,
            createdAt: {
                $gte: moment().startOf("year").toDate(),
                $lte: moment().endOf("year").toDate()
            }
        });

        charges.forEach(({ createdAt, valeur }) => {
            const monthIndex = moment(createdAt).month();
            chargesPerMonth[monthIndex] += valeur;
        });

        res.status(200).json(chargesPerMonth);
    } catch (err) {
        console.error("Error in getChargeTotalForEveryMonthCurrentYear:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.getDailyChargesForSpecificMonth = async (req, res) => {
    try {
        const { month } = req.params;
        const userId = req.user._id;
        const currentYear = moment().year();
        const startDate = moment(`${currentYear}-${month}-01`).startOf("month");
        const endDate = moment(startDate).endOf("month");
        const daysInMonth = endDate.date();
        const dailyCharges = Array(daysInMonth).fill(0);

        const charges = await Financier.find({
            creerPar: userId,
            createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() }
        });

        charges.forEach(({ createdAt, valeur }) => {
            const dayIndex = moment(createdAt).date() - 1;
            dailyCharges[dayIndex] += valeur;
        });

        res.status(200).json(dailyCharges);
    } catch (err) {
        console.error("Error in getDailyChargesForSpecificMonth:", err);
        res.status(500).json({ error: err.message });
    }
};

exports.getChargeForEveryMonthOfYear = async (req, res) => {
    try {
        const userId = req.user._id;
        const currentYear = moment().year();
        const chargesPerMonth = Array(12).fill(0);

        for (let month = 0; month < 12; month++) {
            const startDate = moment(`${currentYear}-${month + 1}-01`).startOf("month");
            const endDate = moment(startDate).endOf("month");

            const charges = await Financier.find({
                creerPar: userId,
                createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() }
            });

            chargesPerMonth[month] = charges.reduce((acc, { valeur }) => acc + valeur, 0);
        }

        res.status(200).json(chargesPerMonth);
    } catch (err) {
        console.error("Error in getChargeForEveryMonthOfYear:", err);
        res.status(500).json({ error: err.message });
    }
};
exports.getAllChargesCompanyAdmin = async (req, res) => {
    try {
        const userId = req.user._id;
        const { month } = req.query;
    
        if (!mongoose.Types.ObjectId.isValid(userId)) {
          return res.status(400).json({ error: "Invalid user ID" });
        }
    
        // 1. Yearly Charges
        const yearlyCharges = await calculeChargesYearly(userId);
    
        // 2. Monthly Charges
        const monthlyCharges = await calculeChargesMonthly(userId);
    
        // 3. Daily Charges for a specific month
        const currentYear = moment().year();
    
        let selectedMonthIndex;
        if (month) {
          const m = moment().month(month); // Accepts "February" or "2"
          if (!m.isValid()) {
            return res.status(400).json({ error: "Invalid month format" });
          }
          selectedMonthIndex = m.month(); // 0-based index
        } else {
          selectedMonthIndex = moment().month(); // Current month index
        }
    
        const startDate = moment().year(currentYear).month(selectedMonthIndex).startOf("month");
        const endDate = moment(startDate).endOf("month");
        const daysInMonth = endDate.date();
    
        const dailyCharges = Array(daysInMonth).fill(0);
    
        const dailyChargesRecords = await Financier.find({
          creerPar: userId,
          createdAt: { $gte: startDate.toDate(), $lte: endDate.toDate() },
        });
    
        dailyChargesRecords.forEach(({ createdAt, valeur }) => {
          const dayIndex = moment(createdAt).date() - 1;
          dailyCharges[dayIndex] += valeur;
        });
    
        // 4. Charges per month for the current year
        const chargesPerMonth = Array(12).fill(0);
    
        for (let m = 0; m < 12; m++) {
          const monthStart = moment().year(currentYear).month(m).startOf("month");
          const monthEnd = moment(monthStart).endOf("month");
    
          const charges = await Financier.find({
            creerPar: userId,
            createdAt: { $gte: monthStart.toDate(), $lte: monthEnd.toDate() },
          });
    
          chargesPerMonth[m] = charges.reduce((sum, { valeur }) => sum + valeur, 0);
        }
    
        // Send all combined results
        res.status(200).json({
          yearlyCharges,
          monthlyCharges,
          dailyCharges,
          chargesPerMonth,
        });
      } catch (err) {
        console.error("Error in getAllChargesCompanyAdmin:", err);
        res.status(500).json({ error: "Internal Server Error" });
      }
  };