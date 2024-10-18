const { sendEmail } = require('../../../utils/email-sender');
class Invoice {
  constructor({facilityInfo, numeration, status, createdAt, image, transmitter, recipient, introTxt, currency, purshes, conditions, rib, footerTxt, theme, showNoneTvaMsg, generalDiscount, noneTvaTxt, coordinates, notes, allowedTVAs, etat, stampDuty, tds,studentfacture, quantite_type }) {
    this.facilityInfo = facilityInfo;
    this.numeration = numeration;
    this.status = status;
    this.image = image;
    this.creationDate = new Date(createdAt);
    this.transmitter = transmitter; // { name: string, contact?: string, address: string, country: string, email: string }
    this.recipient = recipient;
    this.introTxt = introTxt;
    this.currency = currency;
    this.purshes = purshes; // [{type:String , description:String ,unitPriceHT :Number , quantity: Number , Tva : discount : Number  totalHT:Number , TotalTtc : Number , startdate:String , endDate : String , typePayment :Sttring , StatusPayment : String }]
    this.purshesFullDetail = [];
    this.showNoneTvaMsg = showNoneTvaMsg;
    this.conditions = conditions; // { paymentTerm: string, paymentMethod?: string, lateInterest: string, closingTxt?: string, generalCondition: string, devisValidity: number }
    this.pricingDetail = {};
    this.rib = rib;
    this.footerTxt = footerTxt;
    this.generalDiscount = generalDiscount;
    this.theme = theme;
    this.coordinates = coordinates;
    this.notes = notes;
    this.tvaMap = {};
    this.totalHT = 0;
    this.stampDuty =stampDuty ;
    this.tds =tds ;
    this.quantite_type = quantite_type;
    this.noneTvaTxt = noneTvaTxt;
    this.studentfacture = studentfacture ;
    this.allowedTVAs = new Set(allowedTVAs);
    this.etat = etat;
 
 
  }
  validatePurshesCalc() {
    let isValid = true;
    let messages = [];
    // guard - check the properties types
    for (const purshe of this.purshes) {
      if (
        typeof purshe.unitPriceHT !== 'number'
        || typeof purshe.tva !== 'number'
        || typeof purshe.discount !== 'number'
        || typeof purshe.totalHT !== 'number'
        || typeof purshe.totalTTC !== 'number'
        ) {
    
        messages.push('invalid input types');
        isValid = false;
        break;
      }
      // guard - check if the tva value is out of the declared tva list in the invoices configs...
      if (purshe.tva > 0 && !this.allowedTVAs.has(purshe.tva)) {
        messages.push(`tva value (${purshe.tva}) should be one of the declared values in the configuration : ${[...this.allowedTVAs].join(', ')}`);
        isValid = false;
        break;
      }
      // important note: when we calculate the totals of each purchase w do not round theme, we round the totals of the list of all purchases
      const totalPrice = purshe.unitPriceHT * purshe.quantity
      const discountAmount = (purshe.discount / 100) * totalPrice;
      const totalHT = totalPrice - discountAmount;
      if (totalHT !== purshe.totalHT) {
        messages.push(`the correct totalHT = ${totalPrice - discountAmount} is different from the provided one (${purshe.totalHT})`);
        isValid = false;
      }
      if (purshe.tva > 0 && this.showNoneTvaMsg) {
        messages.push('showing none tva message flag == true, but some tva value is greater then zero ' + purshe.tva);
        isValid = false;
      }
      const totalTTC = ( totalHT + totalHT * (purshe.tva / 100) );
      if ( totalTTC !== Number(purshe.totalTTC) ) {
        messages.push(`the correct totalTTC = ${totalTTC} is different from the provided one = ${purshe.totalTTC}`);
        isValid = false;
      }
    }
    if (isValid) {
      messages.push('all purshes list are valid');
    }
    return { isValid, messages: messages.join(', ') };
  }
//   // ----------------------------------------------------------------------- calculate totals of the invoice
//   calculateTotal() {
//     const detailedCalc = [];
//     if(this.applayTVA == undefined){
//       this.applayTVA = true
//     }
//     if (this.applayTVA) {
//         let generalTotalHT = 0; // Total HT
//         let totalDiscount = 0;
//         let finalTotalHT;
//         let generalTotalTTC = 0;
//         const tvaMap = {};
//         for (let i = 0; i < this.purshes.length; i++) {
//             const { tva, discount, totalHT } = this.purshes[i];
//             generalTotalHT += totalHT;
//             // tvaList
//             if (!tvaMap.hasOwnProperty(tva)) tvaMap[tva] = 0;
//             if (this.generalDiscount > 0 && Object.keys(tvaMap).length > 1) {
//                 throw new Error('we can not apply a general discount if we have a set of different tva percentages');
//             }
//             tvaMap[tva] += (tva / 100) * totalHT;
//         }
//         detailedCalc.push({ title: 'Total HT', value: `${generalTotalHT.toFixed(2)} ${this.currency}` });
//         if (this.generalDiscount > 0) {
//             for (const tva in tvaMap) {
//                 tvaMap[tva] -= tvaMap[tva] * (this.generalDiscount / 100);
//             }
//             totalDiscount = (this.generalDiscount / 100) * generalTotalHT;
//             detailedCalc.push({ title: `Remise générale (${this.generalDiscount}%)`, value: `${totalDiscount.toFixed(2)} ${this.currency}` });
//             finalTotalHT = generalTotalHT - totalDiscount;
//             detailedCalc.push({ title: `Total HT final`, value: `${finalTotalHT.toFixed(2)} ${this.currency}` });
//         }
//         const tvaMapSortedKeys = Object.keys(tvaMap).sort((key1, key2) => Number(key1) - Number(key2));
//         for (const tva of tvaMapSortedKeys) {
//             detailedCalc.push({ title: `TVA(${tva}%)`, value: `${tvaMap[tva].toFixed(2)} ${this.currency}` });
//             generalTotalTTC += Number(tvaMap[tva].toFixed(2));
//         }
//         generalTotalTTC += generalTotalHT - totalDiscount;
//         detailedCalc.push({ title: `Total TTC`, value: `${generalTotalTTC.toFixed(2)} ${this.currency}` });
//     } else {
//         let total = 0;
//         let totalDiscount = 0;
//         let finalTotal = 0;
//         if (this.showNoneTvaMsg) {
//             detailedCalc.push({ title: ``, value: `${this.noneTvaTxt}` });
//         }
//         for (const purshe of this.purshes) total += purshe.totalHT;
//         detailedCalc.push({ title: `Total`, value: `${total.toFixed(2)} ${this.currency}` });
//         if (this.generalDiscount > 0) {
//             totalDiscount = (this.generalDiscount / 100) * total;
//             detailedCalc.push({ title: `Remise générale (${this.generalDiscount}%)`, value: `${totalDiscount.toFixed(2)} ${this.currency}` });
//             finalTotal = total - totalDiscount;
//             detailedCalc.push({ title: `Sous-Total`, value: `${finalTotal.toFixed(2)} ${this.currency}` });
//         }
//     }
//     // console.log(detailedCalc, ": detailedCalc for in")
//     return detailedCalc;
// }

calculateTotal({isInsc, type, summary}) {
  const detailedCalc = [];
  
  // Check for valid purshes array
  if (!Array.isArray(this.purshes)) {
    throw new TypeError('purshes should be an array');
  }
   console.log(isInsc , type)
  // Calculate Total HT
  let generalTotalHT = this.purshes.reduce((sum, { totalHT }) => sum + totalHT, 0);
  let finalTotalHT = generalTotalHT;

  if ((isInsc && type === "insc") )  {
    detailedCalc.push({ title: 'Total', value: `${generalTotalHT.toFixed(2)} ${this.currency}` });
    if (this.generalDiscount > 0) {
      const totalDiscount = (this.generalDiscount / 100) * generalTotalHT;
      finalTotalHT -= totalDiscount;
      detailedCalc.push({ title: `Remise(${this.generalDiscount}%)`, value: `${totalDiscount.toFixed(2)} ${this.currency}` });
      detailedCalc.push({ title: 'Sous-Total Moins Les Remise', value: `${finalTotalHT.toFixed(2)} ${this.currency}` });
    }
  } else  if (type !=="insc"){
    detailedCalc.push({ title: 'Sous-Total', value: `${generalTotalHT.toFixed(2)} ${this.currency}` });
    if (this.generalDiscount > 0) {
      const totalDiscount = (this.generalDiscount / 100) * generalTotalHT;
      finalTotalHT -= totalDiscount;
      detailedCalc.push({ title: `Remise  (${this.generalDiscount}%)`, value: `${totalDiscount.toFixed(2)} ${this.currency}` });
      detailedCalc.push({ title: 'Sous-Total final', value: `${finalTotalHT.toFixed(2)} ${this.currency}` });
    }


  // Calculate TVA
  let totalTVA = 0;
  if (this.applayTVA) {
    const tvaMap = this.purshes.reduce((map, { tva, totalHT }) => {
      if (tva > 0) {
        const tvaValue = totalHT * (tva / 100);
        map[tva] = (map[tva] || 0) + tvaValue;
        totalTVA += tvaValue;
      }
      return map;
    }, {});
    for (const [tva, value] of Object.entries(tvaMap).sort(([a], [b]) => a - b)) {
      detailedCalc.push({ title: `TVA(${tva}%)`, value: `${value.toFixed(2)} ${this.currency}` });
    }
    const GeneralTotal = finalTotalHT + totalTVA
    detailedCalc.push({ title: 'Taxe Total TVA', value: `${GeneralTotal.toFixed(2)} ${this.currency}` });
  }


  // Calculate Droit de Timbre
  const stampDuty = this.stampDuty || 0;
  if (this.purshes.some(purshe => purshe.tva > 0) && stampDuty > 0) {
    detailedCalc.push({ title: 'DT', value: `${stampDuty.toFixed(2)} ${this.currency}` });
  }
    console.log("res",this.tds)
  const SansretenueAlaSource = finalTotalHT + totalTVA + stampDuty;
  const tds = this.tds || 0;
  if (this.purshes.some(purshe => purshe.tva > 0 ) && (tds > 0)) {
    detailedCalc.push({ title: 'Total TVA', value: `${SansretenueAlaSource.toFixed(2)} ${this.currency}` });
  }
   
  // Apply Retenu à la Source  && SansretenueAlaSource > 1000
  let retenuALaSource = this.tds;
    if (this.purshes.type !=="Inscription" && type !=="insc" ) {
  if (this.purshes.some(purshe => purshe.tva > 0) && (tds > 0 && SansretenueAlaSource > 1000 )) {
    retenuALaSource = SansretenueAlaSource * (tds / 100);
    detailedCalc.push({ title: `RS (${tds}%)`, value: `${retenuALaSource.toFixed(2)} ${this.currency}` });
    console.log("retenuALaSource",retenuALaSource)

  } else {
    if (this.purshes.some(purshe => purshe.tva > 0) && (tds > 0 )) {
      retenuALaSource = SansretenueAlaSource * (tds / 100);
      detailedCalc.push({ title: `RS (${tds}%)`, value: `${retenuALaSource.toFixed(2)} ${this.currency}` });
      console.log("retenuALaSource",retenuALaSource)

    }

  }
}

  // Final Total TTC
  const generalTotalTTC = SansretenueAlaSource - retenuALaSource;
  detailedCalc.push({ title: 'Solde TTC', value: `${generalTotalTTC.toFixed(2)} ${this.currency}` });

}
  return detailedCalc;
}

  async sendEmail(filePath, email = (this.recipient && this.recipient.email), fileType) {
    try {
      const emailConfigs = {
        service: "Gmail",
        user: process.env.EMAIL_ADDRESS,
        pass: process.env.EMAIL_PASS,
        from: process.env.EMAIL_ADDRESS, 
        to: email,
        subject: `${fileType}: ${this.numeration}`,
        html: `<h3> Ci joint, vous trouverez votre ${fileType} demandé </h3>`,
        attachments: [{
          filename: this.numeration,
          path: filePath,
          contentType: 'application/pdf'
        }]
      };
      await sendEmail(emailConfigs);
    } catch (error) {
      console.log(error.message);
    }
  }
}
module.exports = Invoice;
