const Entreprise = require("../../models/Enterprise");

exports.getEspaceStockageRestant = async (req, res)=>{
    try{

        
        const response = await Entreprise.find().populate({
            path:"licenceId",
            select:"remainingDataSizeMb -_id"
        })

        let stockageTotal = 150 * 1024; //150Go * 1024 = 153600Mo
        let stockageUtiliser = 0;
        response.forEach((res)=>{
           stockageUtiliser += res.licenceId.remainingDataSizeMb // contient le stockage utiliser par entreprise en Mo
        })

        const pourcentageStockageRestant = Math.floor((stockageUtiliser / stockageTotal) * 100);

        const stockageRestant = stockageTotal - stockageUtiliser;
        
        res.status(200).send({ stockageTotal : stockageTotal,stockageUtiliser:stockageUtiliser,stockageRestant: stockageRestant , pourcentageStockageRestant : pourcentageStockageRestant });
    }catch(err){
        res.status(500).send("Internal Server Error");
    }
}