const moment = require("moment");
const Devis = require("../../models/Devis");

exports.getDevisCountCurrentYear = async (req , res)=>{
    try{
        // Get current date
        const dateSysteme = moment();

        // Calculate the start and end dates for the current year
        const currentYearStart = moment(dateSysteme).startOf('year');
        const currentYearEnd = moment(dateSysteme).endOf('year');
        
        // Retrieve devis for the current year
        const currentYearDevis = await Devis.find({
            createdAt: {
                $gte: currentYearStart.toDate(),
                $lte: currentYearEnd.toDate()
            }
        }).populate({
            path: "createdBy",
            select: "role",
        });

        let countDevisCurrentYearSuperAdmin =0;
        let countDevisCurrentYearCompanyAdmin =0;
        currentYearDevis.forEach(devis => {
            if(devis.createdBy.role === "commercial"){
                countDevisCurrentYearSuperAdmin++
            }
            else if(devis.createdBy.role === "company-admin"){
                countDevisCurrentYearCompanyAdmin++
            }
        });

        res.status(200).send({
            countDevisCurrentYearSuperAdmin,
            countDevisCurrentYearCompanyAdmin
        })
    }catch(err){
        res.status(500).send("Internal Server Error")
    }
}

exports.getDevisCountCurrentMonth = async (req, res)=>{
    try{
        // Get the start of the current month
        const currentMonthStart = moment().startOf('month').format('YYYY-MM-DD');

        // Get the end of the current month
        const currentMonthEnd = moment().endOf('month').format('YYYY-MM-DD');

        const currentMonthDevis = await Devis.find({
            createdAt: {
                $gte: currentMonthStart,
                $lte: currentMonthEnd
            }
        }).populate({
            path: "createdBy",
            select: "role",
        });

        let countDevisCurrentMonthsSuperAdmin =0;
        let countDevisCurrentMonthCompanyAdmin =0;
        currentMonthDevis.forEach(devis => {
            if(devis.createdBy.role === "commercial"){
                countDevisCurrentMonthsSuperAdmin++
            }
            else if(devis.createdBy.role === "company-admin"){
                countDevisCurrentMonthCompanyAdmin++
            }
        });

        res.status(200).send({
            countDevisCurrentMonthsSuperAdmin,
            countDevisCurrentMonthCompanyAdmin
        })
    }catch(err){
        res.status(500).send("Internal Server Error")
    }
}