
const inscription = require ("../../models/Inscription")

const mongoose = require("mongoose");
const moment = require("moment");

const checkOverduePayments = async (req, res) => {
  try {
    // Fetch invoices of type 'Inscriptiion'
    const factures = await inscription.find().populate("recipient"); 
      console.log(factures)

    let overduePurchases = [];

    factures.forEach(facture => {
        facture.purshes.forEach(purchase => {
            console.log("purchase.endDate", purchase.endDate);  
      const endDate = new Date(purchase.endDate);  
      console.log("endDate", endDate)
      
      const currentDate = new Date()
      console.log("currentDate",currentDate)
      const yearsUntiDate = currentDate.getFullYear() - endDate.getFullYear(); 
      const monthUntilDate = currentDate.getMonth() - endDate.getMonth();
      const endDays = endDate.toString().split("-");
      const dausss = currentDate.toString().split("-");
      console.log("hell",dausss );
       const hello = Number(dausss[0].split(" ")[2]) - Number(endDays[0].split(" ")[2]); 
             
          console.log("Days:", hello);
          console.log("months:", monthUntilDate);
          console.log("years:", yearsUntiDate);
          
        
          if (
            (purchase.statusPayment === "unpaid" || purchase.statusPayment === "en cours") &&
            hello >= 0
          ) {
            overduePurchases.push({
              factureId: facture._id,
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

     

