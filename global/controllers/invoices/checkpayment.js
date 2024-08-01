const inscription = require("../../models/Inscription");
const mongoose = require("mongoose");

const checkOverduePayments = async (req, res) => {
  try {
    // Fetch invoices of type 'Inscription'
    const factures = await inscription.find().populate("recipient");
    console.log(factures);

    let overduePurchases = [];

    factures.forEach(facture => {
      facture.purshes.forEach(purchase => {
            const currentDate = new Date();
             const endDate = purchase.endDate ;
        
            const currentDay = currentDate.toString().split("-");
          
            const yearsDifference = currentDate.getFullYear() - Number(endDate.split("/")[2])
            console.log("currentDate",currentDate,"currentYear:",currentDate.getFullYear())
            console.log("endDate",endDate,"endYear:",Number(endDate.split("/")[2]))

          
            const monthsDifference = currentDate.getMonth()+1 - Number(endDate.split("/")[1]);
             console.log("currentDate",currentDate,"currentMonth:",currentDate.getMonth()+1)
             console.log("enddatees",endDate,"endMonth:",Number(endDate.split("/")[1])) 
             const daysDifference = Number(currentDay[0].split(" ")[2]) - Number(endDate.split("/")[0]);
             console.log("currentdate",currentDate,"currentday",Number(currentDay[0].split(" ")[2]))
             console.log("enddatees",endDate,"endday",Number(endDate.split("/")[0]))

        
     
              console.log("Years",yearsDifference)
              console.log("months",monthsDifference)
              console.log("days",daysDifference)
              let isOverdue = false;

      

        if (yearsDifference > 0 ) {isOverdue = true ;} else if (yearsDifference <  0) {isOverdue = false}
          else if (yearsDifference === 0 ){ 
                        if (monthsDifference > 0 ) {isOverdue = true ;} else if (monthsDifference <  0) {isOverdue = false}
                          else if (monthsDifference === 0 ){ 
                            if (daysDifference >= 0 || daysDifference === -1  ) {isOverdue = true ;} else {isOverdue = false}
                          }
        
          }  
              
          console.log(isOverdue)

        if (
          (purchase.statusPayment === "unpaid" || purchase.statusPayment === "en cours") &&
          isOverdue
        ) {
          overduePurchases.push({
            factureId: facture._id,
            statusPayment:purchase.statusPayment,
            endDate: purchase.endDate,
            recipientName: facture.recipient.name,
            recipientId: facture.recipient.id ? facture.recipient.id._id : null
          });
        }
      });
    });

    if (overduePurchases.length > 0) {
      return res.status(200).send({
        message: "You should pay for the following overdue unpaid purchases.",
        overduePurchases
      });
    } else {
      return res.status(200).send({
        message: "No overdue unpaid purchases found."
      });
    }
  } catch (err) {
    console.error("Error fetching factures:", err);
    return res.status(500).send({
      message: "Internal server error."
    });
  }
};

module.exports = {
  checkOverduePayments
};
