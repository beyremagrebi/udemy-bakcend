
const { getFolderSizeInMB, formatBytes } = require("../../../../../scripts/storage-folder");
const Entreprise = require("../../models/Enterprise");
const Licence = require("../../models/Licence");
const path = require("path");
exports.getEspaceStockageRestant = async (_req, res)=>{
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




exports.getEspaceStockageRestantByEnterprise = async (req, res) => {
  try {
    const enterpriseId = req.params.enterpriseId;

    const licence = await Licence.findOne({ enterpriseId });

    if (!licence) {
      return res.status(404).json({ message: "Licence not found for this enterprise" });
    }

    const maxSizeMb = licence.totalStorage ?? 5120;
    const folderName = `enterprise-${enterpriseId}`;
    const folderPath = path.join(process.env.UPLOADS_FOLDER, folderName);

    const usedSizeMb = await getFolderSizeInMB(folderPath);
    const remainingMb = Math.max(0, maxSizeMb - usedSizeMb);
    const usedPercentage = maxSizeMb > 0 ? Math.floor((usedSizeMb / maxSizeMb) * 100) : 0;

    licence.remainingDataSizeMb = remainingMb;
    await licence.save();

    const toBytes = mb => mb * 1024 * 1024;

    return res.status(200).json({
      enterpriseId,

      usedSizeMb,
      remainingMb,
      totalStorageMb: maxSizeMb,
      usedPercentage,

      usedSizeFormatted: formatBytes(toBytes(usedSizeMb)),
      remainingFormatted: formatBytes(toBytes(remainingMb)),
      totalStorageFormatted: formatBytes(toBytes(maxSizeMb)),
    });
  } catch (error) {
    console.error("Error calculating enterprise storage:", error);
    return res.status(500).send("Internal Server Error");
  }
};