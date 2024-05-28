const moment = require("moment");
const Facture = require("../../models/Facture");

exports.getFacturesCountCurrentYear = async (req , res)=>{
    try{
        // Get current date
        const dateSysteme = moment();

        // Calculate the start and end dates for the current year
        const currentYearStart = moment(dateSysteme).startOf('year').format('YYYY-MM-DD');
        const currentYearEnd = moment(dateSysteme).endOf('year').format('YYYY-MM-DD');
        
        // Retrieve factures for the current year
        const currentYearFactures = await Facture.find({
            createdAt: {
                $gte: currentYearStart,
                $lte: currentYearEnd
            }
        }).populate({
            path: "createdBy",
            select: "role",
        });

        let countFacturesCurrentYearSuperAdmin =0;
        let countFacturesCurrentYearCompanyAdmin =0;
        currentYearFactures.forEach(facture => {
            if(facture.createdBy.role === "commercial"){
                countFacturesCurrentYearSuperAdmin++
            }
            else if(facture.createdBy.role === "company-admin"){
                countFacturesCurrentYearCompanyAdmin++
            }
        });

        res.status(200).send({
            countFacturesCurrentYearSuperAdmin,
            countFacturesCurrentYearCompanyAdmin
        })
    }catch(err){
        res.status(500).send("Internal Server Error")
    }
}

exports.getFacturesCountCurrentMonth = async (req, res)=>{
    try{
        // Get the start of the current month
        const currentMonthStart = moment().startOf('month');

        // Get the end of the current month
        const currentMonthEnd = moment().endOf('month');

        const currentMonthFactures = await Facture.find({
            createdAt: {
                $gte: currentMonthStart.toDate(),
                $lte: currentMonthEnd.toDate()
            }
        }).populate({
            path: "createdBy",
            select: "role",
        });

        let countFactureCurrentMonthSuperAdmin =0;
        let countFacturesCurrentMonthCompanyAdmin =0;
        currentMonthFactures.forEach(facture => {
            if(facture.createdBy.role === "commercial"){
                countFactureCurrentMonthSuperAdmin++
            }
            else if(facture.createdBy.role === "company-admin"){
                countFacturesCurrentMonthCompanyAdmin++
            }
        });

        res.status(200).send({
            countFactureCurrentMonthSuperAdmin,
            countFacturesCurrentMonthCompanyAdmin
        })
    }catch(err){
        res.status(500).send("Internal Server Error")
    }
}