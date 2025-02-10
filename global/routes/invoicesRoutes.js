const rm = new (require("../../utils/RouteManager"))()

const createFacture = require("../controllers/invoices/createFacture")
const createDevis = require("../controllers/invoices/createDevis")
const { getFactureById,getFactureByIdMobile, getFacturesByEnterpriseId, getFacturesByRecipientEmail, getFacturesByFacility, getFacturesByFacilityPagination } = require("../controllers/invoices/getFacture")
const { getDevisById, getDevisByEnterpriseId, getDevisByRecipientEmail, getDevisByFacilityId } = require("../controllers/invoices/getDevis")
// const { preInscToInsc } = require("../controllers/invoices/preInscToInsc.js")
const { marquerCommePayer, marquerCommeAnnuler } = require("../controllers/invoices/marquerFacture")
// const { UpdateFacture } = require("../controllers/invoices/UpdateFacture.js")
const { marquerDevisCommeSignee, marquerDevisCommeRefusee } = require("../controllers/invoices/marquerDevis")
const updateFacture = require("../controllers/invoices/updateFacture")
const { getOverduePayments } = require("../controllers/invoices/checkpayment")
const paginationMiddleware = require("../../middlewares/paginationMiddleware")
const { deleleteInscription } = require("../controllers/invoices/deleteFacture")

// POST /api/create-facture?type=<facture|insc|pre-insc>
rm.post("/create-facture", createFacture)

// GET /api/get-facture-by-id/:id?type=<inscription|facture>&resType=<pdf|json>
rm.get("/get-facture-by-id/:id", getFactureById)
rm.get("/get-facture-url-by-id/:id", getFactureByIdMobile)
// GET /api/get-factures-by-recipient-email?type=<facture|insc>&email=exemple@gmail.com
rm.get("/get-factures-by-recipient-email", getFacturesByRecipientEmail)
// rm.get ("/Modifier-Facture/:id",UpdateFacture)
rm.post("/create-devis", createDevis)
rm.put("/update-facture-by-id/:id", updateFacture)

// GET /api/get-facture-by-enterprise-id/:id?type=<facture|insc|pre-insc>
rm.get("/get-facture-by-enterprise-id-pagination/:id",paginationMiddleware, getFacturesByEnterpriseId)

// GET /api/pre-inscription-to-inscription/:id
// rm.post("/pre-inscription-to-inscription/:id", preInscToInsc)

// POST /api/create-devis
rm.post("/create-devis", createDevis)

// GET /api/get-devis-by-id/:id?resType=<pdf|json>
rm.get("/get-devis-by-id/:id", getDevisById)

// GET /api/get-devis-by-recipient-email?email=exemple@gmail.com
rm.get("/get-devis-by-recipient-email", getDevisByRecipientEmail)

// GET /api/get-devis-by-enterprise-id/:id
rm.get("/get-devis-by-enterprise-id/:id", getDevisByEnterpriseId)

rm.put("/marquer-facture-comme-payer-by-id/:id",marquerCommePayer)

rm.put("/marquer-facture-comme-paiement-annuler-by-id/:id", marquerCommeAnnuler)

rm.put("/marquer-devis-by-id-comme-signee/:id", marquerDevisCommeSignee)

rm.put("/marquer-devis-by-id-comme-refusee/:id", marquerDevisCommeRefusee)

rm.get("/getOverduePayments/:id",getOverduePayments) ; 

rm.get("/getFacturesByFacility/:facility",getFacturesByFacility) ;
rm.get("/getFacturesByFacility-pagination/:facility",paginationMiddleware,  getFacturesByFacilityPagination) ;

rm.get("/getDevisByFacilityId/:facility",paginationMiddleware,getDevisByFacilityId)

rm.delete("/delete-Facture/:id",deleleteInscription)
// rm.get("/getstudentByResponsable",GetStudentByResponsable)
module.exports = rm


