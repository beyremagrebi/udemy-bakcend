const axios = require("axios");

exports.getChiffreAffaireSuperAdmin = async (req , res)=>{
    try{
        const responseGainCommercials = await axios.get(`${process.env.SERVER_URL}get-total-gain-commercials-per-year`);
        const reponseChargeCommercials = await axios.get(`${process.env.SERVER_URL}get-total-charge-cette-annee`);

        const chiffreAffairesSuperAdminCurrentYear = responseGainCommercials.data.currentYearGain - reponseChargeCommercials.data.currentYearChargeForSuperAdmin
        const chiffreAffairesSuperAdminPreviousYear = responseGainCommercials.data.previousYearGain - reponseChargeCommercials.data.previousYearChargeForSuperAdmin
        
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
        const responseGainCommercialsPerMonth = await axios.get(`${process.env.SERVER_URL}get-total-gain-commercials-per-month`);
        const reponseChargeCommercialsPerMonth = await axios.get(`${process.env.SERVER_URL}get-total-charge-chaque-mois-cette-annee`);

        const chiffreAffairesSuperAdminCurrentYear = [];

        const chiffreAffairesSuperAdminCurrentMonth = responseGainCommercialsPerMonth.data.monthlyGains[new Date().getMonth()] - reponseChargeCommercialsPerMonth.data.monthlyChargesForSuperAdmin[new Date().getMonth()]  ;
        const chiffreAffairesSuperAdminPreviousMonth = responseGainCommercialsPerMonth.data.monthlyGains[(new Date().getMonth() - 1 + 12) % 12] - reponseChargeCommercialsPerMonth.data.monthlyChargesForSuperAdmin[(new Date().getMonth() - 1 + 12) % 12]; // Account for the case when the current month is January

        for (let i = 0; i < 12; i++) {
            chiffreAffairesSuperAdminCurrentYear[i] = responseGainCommercialsPerMonth.data.monthlyGains[i] - reponseChargeCommercialsPerMonth.data.monthlyChargesForSuperAdmin[i];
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
        // Get the month from the request parameters
        const { month } = req.params;

        // Get the gain data for the specific month
        const gainResponse = await axios.get(`${process.env.SERVER_URL}get-total-gain-commercials-per-day/${month}`);

        // Get the charge data for the specific month
        const chargeResponse = await axios.get(`${process.env.SERVER_URL}get-total-charge-chaque-jour-cette-mois/${month}`);

        // Calculate the chiffre d'affaire per day for the specific month
        const chiffreAffairePerDay = gainResponse.data.map((gain, index) => gain - chargeResponse.data.chargesPerDayForSuperAdmin[index]);

        // Send the chiffre d'affaire per day as response
        res.status(200).json(chiffreAffairePerDay);
    } catch (err) {
        res.status(500).send("Internal Server Error");
    }
};