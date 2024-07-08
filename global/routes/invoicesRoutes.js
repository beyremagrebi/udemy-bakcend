const rm = new (require("../../utils/RouteManager"))()

const createFacture = require("../controllers/invoices/createFacture")
const createDevis = require("../controllers/invoices/createDevis")
const { getFactureById, getFacturesByEnterpriseId } = require("../controllers/invoices/getFacture")
const { getDevisById, getDevisByEnterpriseId } = require("../controllers/invoices/getDevis")
// const { preInscToInsc } = require("../controllers/invoices/preInscToInsc.js")
const { marquerCommePayer, marquerCommeAnnuler } = require("../controllers/invoices/marquerFacture")
// const { UpdateFacture } = require("../controllers/invoices/UpdateFacture.js")
const { verifyToken } = require("../../middlewares/verifyToken.js")
const { marquerDevisCommeSignee, marquerDevisCommeRefusee } = require("../controllers/invoices/marquerDevis")
const { marquerPreInscriptionCommeSignee, marquerPreInscriptionCommeRefusee } = require("../controllers/invoices/marquerPreInscription")
const  updateFacture  = require("../controllers/invoices/updateFacture")

// POST /api/create-facture?type=<facture|insc|pre-insc>
rm.post("/create-facture",verifyToken, createFacture)



// GET /api/get-facture-by-id/:id?type=<inscription|facture>&resType=<pdf|json>
rm.get("/get-facture-by-id/:id", verifyToken,getFactureById)
// rm.get ("/Modifier-Facture/:id",UpdateFacture)
rm.post("/create-devis",verifyToken, createDevis)
rm.put ("/update-facture-by-id/:id", verifyToken, updateFacture)

// GET /api/get-facture-by-enterprise-id/:id?type=<facture|insc|pre-insc>
rm.get("/get-facture-by-enterprise-id/:id",verifyToken, getFacturesByEnterpriseId)

// GET /api/pre-inscription-to-inscription/:id
// rm.post("/pre-inscription-to-inscription/:id",verifyToken, preInscToInsc)

// POST /api/create-devis
rm.post("/create-devis",verifyToken, createDevis)

// GET /api/get-devis-by-id/:id?resType=<pdf|json>
rm.get("/get-devis-by-id/:id",verifyToken, getDevisById)

// GET /api/get-devis-by-enterprise-id/:id
rm.get("/get-devis-by-enterprise-id/:id",verifyToken, getDevisByEnterpriseId)

rm.put("/marquer-facture-comme-payer-by-id/:id", marquerCommePayer)

rm.put("/marquer-facture-comme-paiement-annuler-by-id/:id", marquerCommeAnnuler)

rm.put("/marquer-devis-by-id-comme-signee/:id", marquerDevisCommeSignee)

rm.put("/marquer-devis-by-id-comme-refusee/:id", marquerDevisCommeRefusee)

rm.put("/marquer-pre-inscription-by-id-comme-signee/:id", marquerPreInscriptionCommeSignee)

rm.put("/marquer-pre-inscription-by-id-comme-refusee/:id", marquerPreInscriptionCommeRefusee)


module.exports = rm