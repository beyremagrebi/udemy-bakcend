const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const userSchema = new Schema({
  firstName: { type: String },
  lastName: { type: String },
  gender: { type: String, enum: ["male", "female"] },
  birthday: { type: String }, // { type: Date }
  birthPlace: { type: String },
  email: { type: String },
  phoneNumber: { type: String },
  secondaryPhoneNumber: { type: String },
  address: { type: String },
  imageUrl: {
    type: String,
    required: true,
    default:
      "https://icon-library.com/images/anonymous-avatar-icon/anonymous-avatar-icon-25.jpg",
  },
  occupation: { type: String },
  password: { type: String },
  stateZip: { type: String },
  comment: { type: String }, // this comment field is a b2c responsable user specification IT IS DIFFIRENT FROM THE COMMENTS ARRAY FIELD BLOW
  enterprise: { type: mongoose.Types.ObjectId, ref: "Enterprise" }, // it represent a reference to the entreprise that this user belongs to
  /**
   * the most important field that will identifiy the role of the user
   * it should take one of those values :
   * - "super-admin" [1] wich represent the super admin of the web application
   * - "system-admin" [1..n] admin that have the right to add enterprises... and can not make crud operation to super-admin (comercial)
   * - "enterprise-admin" [1] wich represent the entreprise admin
   * - "collaborators" wich devise to two main roles:
   *    - "admin" wich represent a simple admin of an entreprise
   *    - "editor" wich represent an editor of an entreprise
   * - "instructor"
   * - "student" wich represent a student in an entreprise
   * - "responsable" wich represent responsable for group of students he can be a responsable of type (B2C or B2B)
   */

  role: {
    type: String,
    enum: [
      "super-admin", // 1
      "commercial", // 1..N
      "company-admin", // 1
      "admin", // 1..N
      "editor", // 1..N
      "instructor", // 1..N
      "student", // 1..N
      "responsable", // 1..N (responsable for a group of student)
    ],
    required: true,
  },
  // isResponsable: { type: Boolean, required: true, default: false },
  responsableFor: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  codeResponsable: { type: String },
  responsable: { type: mongoose.Types.ObjectId, ref: "User" },
  responsableType: { type: String, enum: ["B2B", "B2C"] },
  siteWeb: { type: String },
  datePaiement: { type: Date },
  dateProchainPaiment: { type: Date },
  montant: { type: String },
  referenceFacture: { type: String },
  etat: {
    type: String,
    required: true,
    enum: ["enAttente", "active", "desactive"],
    default: "enAttente",
  },
  // responsable: { type: mongoose.Types.ObjectId, ref: "Responsable" }, TOBE MODIFIED...
  country: { type: String },
  city: { type: String },
  cin: { type: String },
  passeport: { type: String },
  bank: { type: String },
  cnssNumber: { type: String },
  firstLogin: { type: Number, required: true, default: 0 },
  rib: { type: String },
  posts: [{ type: mongoose.Types.ObjectId, ref: "Post" }],
  comments: [{ type: mongoose.Types.ObjectId, ref: "Comment" }],
  invitations: [
    {
      sender: { type: mongoose.Types.ObjectId, ref: "User" },
      receiver: { type: mongoose.Types.ObjectId, ref: "User" },
      status: { type: String, enum: ["pending", "accepted", "rejected"] },
    },
  ],
  friends: [{ type: mongoose.Types.ObjectId, ref: "User" }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "Classe" }], // in case that our user is an instructor he needs an array of the classes that he teach them...
  classe: { type: mongoose.Types.ObjectId, ref: "Classe" }, // in case the user role is a student he need to belong to a class
  subjects: [{ type: mongoose.Types.ObjectId, ref: "Subject" }], // matieres

  //-----------------------------------------------------------------------commercial-special-fields
  addedEnterprises: [{ type: mongoose.Types.ObjectId, ref: "Enterprise"}], // list of enterprises added by this `commercial`

  //-----------------------------------------------------------------------mobile-special-fields
  fcmToken: { type: String } //a mobile device token used to identify the user's device
  
});

module.exports = mongoose.model("User", userSchema, "users", { strict: false });
