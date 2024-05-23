const { calculAllGainDeCommercials, calculChargeTotalForYear, calculAllGainDeCommercialsMonthly, calculChargeTotalForEveryMonthCurrentYear, calculGainForSpecificMonth, calculChargeForSpecificMonth } = require("../../utils/function");
exports.getChiffreAffaireSuperAdmin = async (req , res)=>{
    try{
        const {currentYearGain, previousYearGain } = await calculAllGainDeCommercials();
        const {currentYearChargeForSuperAdmin, previousYearChargeForSuperAdmin} = await calculChargeTotalForYear();

        let chiffreAffairesSuperAdminCurrentYear = 0;
        let chiffreAffairesSuperAdminPreviousYear = 0;

        chiffreAffairesSuperAdminCurrentYear = currentYearGain - currentYearChargeForSuperAdmin
        chiffreAffairesSuperAdminPreviousYear = previousYearGain - previousYearChargeForSuperAdmin
        
        let percentageDifference = ((chiffreAffairesSuperAdminCurrentYear - chiffreAffairesSuperAdminPreviousYear) / Math.abs(chiffreAffairesSuperAdminCurrentYear)) * 100;
        if(chiffreAffairesSuperAdminPreviousYear === 0 && chiffreAffairesSuperAdminCurrentYear === 0 ){
            percentageDifference = "0%";
        }else if(chiffreAffairesSuperAdminCurrentYear === 0 && chiffreAffairesSuperAdminPreviousYear !== 0){
            percentageDifference = "-100%";
        }else {
            percentageDifference = Math.floor(percentageDifference * 100) / 100 + "%";  
        }
        
        res.status(200).send({
            chiffreAffairesSuperAdminCurrentYear: chiffreAffairesSuperAdminCurrentYear,
            chiffreAffairesSuperAdminPreviousYear : chiffreAffairesSuperAdminPreviousYear,
            percentageDifference : percentageDifference
        });
    }catch(err){
        res.status(500).send("Internal Server Error");
    }
}

exports.getChiffreAffaireSuperAdminPerMonth = async (req, res) => {
    try {
        const {monthlyGains } = await calculAllGainDeCommercialsMonthly();
        const {monthlyChargesForSuperAdmin} = await calculChargeTotalForEveryMonthCurrentYear();

        const chiffreAffairesSuperAdminCurrentYear = [];
<<<<<<< Updated upstream
        const chiffreAffairesSuperAdminCurrentMonth = responseGainCommercialsPerMonth.data.monthlyGains[new Date().getMonth()] - reponseChargeCommercialsPerMonth.data.monthlyChargesForSuperAdmin[new Date().getMonth()]  ;
        const chiffreAffairesSuperAdminPreviousMonth = responseGainCommercialsPerMonth.data.monthlyGains[(new Date().getMonth() - 1 + 12) % 12] - reponseChargeCommercialsPerMonth.data.monthlyChargesForSuperAdmin[(new Date().getMonth() - 1 + 12) % 12]; // Account for the case when the current month is January
=======

        const chiffreAffairesSuperAdminCurrentMonth = monthlyGains[new Date().getMonth()] - monthlyChargesForSuperAdmin[new Date().getMonth()]  ;
        const chiffreAffairesSuperAdminPreviousMonth = monthlyGains[(new Date().getMonth() - 1 + 12) % 12] - monthlyChargesForSuperAdmin[(new Date().getMonth() - 1 + 12) % 12]; // Account for the case when the current month is January
>>>>>>> Stashed changes

        for (let i = 0; i < 12; i++) {
            chiffreAffairesSuperAdminCurrentYear[i] = monthlyGains[i] - monthlyChargesForSuperAdmin[i];
        }

        const diff = chiffreAffairesSuperAdminCurrentMonth - chiffreAffairesSuperAdminPreviousMonth;
        const maxGain = Math.max(Math.abs(chiffreAffairesSuperAdminCurrentMonth), Math.abs(chiffreAffairesSuperAdminPreviousMonth));
        const percentageDifference = maxGain !== 0 ? (diff / maxGain) * 100 : 0;

        res.status(200).send({
            chiffreAffairesSuperAdminCurrentYear: chiffreAffairesSuperAdminCurrentYear,
            chiffreAffairesSuperAdminCurrentMonth: chiffreAffairesSuperAdminCurrentMonth,
            chiffreAffairesSuperAdminPreviousMonth: chiffreAffairesSuperAdminPreviousMonth,
            percentageDifference: percentageDifference.toFixed(2) + "%" // Rounded to two decimal places
        });
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};


exports.getChiffreAffairePerDayForSpecificMonth = async (req, res) => {
    try {

        // Get the gain data for the specific month
        const gain  = await calculGainForSpecificMonth(req.params.month);

        // Get the charge data for the specific month
        const { chargesPerDayForSuperAdmin } = await calculChargeForSpecificMonth(req.params.month);

        // Calculate the chiffre d'affaire per day for the specific month
        const chiffreAffairePerDay = gain.map((g, index) => g - chargesPerDayForSuperAdmin[index]);

        // Send the chiffre d'affaire per day as response
        res.status(200).json(chiffreAffairePerDay);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};