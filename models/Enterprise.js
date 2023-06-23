const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const enterpriseSchema = new Schema({
  name: { type: String, required: true, minlength: 2, maxlength: 30 },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  secondaryPhone: { type: String },
  description: { type: String, minlength: 10 },
  physiqualAddress: { type: String },
  logoUrl: {
    type: String,
    default:
      "https://media.licdn.com/dms/image/D4D22AQEmsZwhand0lQ/feedshare-shrink_800/0/1683061981152?e=1687996800&v=beta&t=XLtFnDeETpV4_zHOQO774oqfmED9jPwA_Ayd8bY_3SE",
  },
  type: [{
    type: String,
    enum: [
      "cresh",
      "jardinDenfent",
      "ecolePrimaire",
      "college",
      "lycee",
      "faculty",
      "centreDeFormation",
    ],
    required: true
  }],
  siteWeb: { type: String },
  paymentDate: { type: String }, // datePaiement
  nextPaymentDate: { type: String }, // dateProchainPaiment
  montant: { type: String },
  billReference: { type: String }, // referenceFacture
  serialNumber: {
    type: String,
    required: true,
    unique: true,
    minlength: 8,
    maxlength: 15,
  }, // matriculeFiscal
  active: { type: Boolean }, // active or not
  paymentState: { type: String, default: "pending" }, // pending - paid - unpaid
  postCode: { type: String },
  city: { type: String },
  comment: { type: String },
  // ManagerFirstName:{type:String},
  // ManagerLastName:{type:String},
  // ManagerPhone:{type:String},
  // ManagerEmail:{type:String},
  // ManagerOccupation:{type:String},
  enterpriseAdmin: { type: mongoose.Types.ObjectId, ref: "User" }, // refrence to the company-admin id
  departements: [{ type: mongoose.Types.ObjectId, ref: "Departement" }],
  users: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  posts: [],
  addedBy: { type: mongoose.Types.ObjectId, ref: "User" }, // the id of the `commercial` that add this enterprise
  speciality: [{ type: mongoose.Types.ObjectId, ref: "speciality" }],
}, { timestamp: true });

module.exports = mongoose.model("Enterprise", enterpriseSchema, "enterprises", {
  strict: false,
});
