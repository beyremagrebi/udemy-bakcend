const mongoose = require("mongoose")
const Schema = mongoose.Schema
const { v4: uuidv4 } = require("uuid");

const userSchema = new Schema(
  {
    firstName: { type: String, required: true, minlength: 2, maxlength: 30 },
    lastName: { type: String, required: true, minlength: 2, maxlength: 30 },
    gender: { type: String, enum: ["homme", "femme", "autre"] },
    birthday: { type: String },
    birthPlace: { type: String },
    email: { type: String, required: true, maxlength: 50 },
    phoneNumber: { type: String, required: true, minlength: 8, maxlength: 16 },
    secondaryPhoneNumber: { type: String },
    address: { type: String, maxlength: 50 },
    imageUrl: {
      type: String,
      default: "default-avatar-icon.jpg",
    },
    occupation: { type: String },
    password: { type: String },
    zipCode: { type: String },
    comment: { type: String, maxlength: 251 }, // this comment field is a b2c responsable user specification IT IS DIFFIRENT FROM THE COMMENTS ARRAY FIELD BLOW
    enterprise: { type: mongoose.Types.ObjectId, ref: "Enterprise" }, // it represent a reference to the entreprise that this user belongs to
    /**
     * the most important field that will identifiy the role of the user
     * it should take one of those values :
     * - "super-admin" [1] wich represent the super admin of the web application
     * - "commercial" [1..n] admin that have the right to add enterprises... and can not make crud operation to super-admin (commercial)
     * - "enterprise-admin" [1] wich represent the entreprise admin
     * - "collaborators" wich devise to two main roles:
     *    - "admin" wich represent a simple admin of an entreprise
     *    - "utilisateur" wich represent an editor of an entreprise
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
        "admin", // 1..N // TODO Remove
        "editor", // 1..N // TODO Remove
        "instructor", // 1..N
        "student", // 1..N
        "responsable", // 1..N (responsable for a group of student) (b2b or b2c)
        "utilisateur", //
      ],
      required: true,
    },
    type: [
      {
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
      },
    ],
    deviceInfo: {
      browser: { type: String },
      os: { type: String },
      device: { type: String },
      platform: { type: String },
      ip: { type: String },
    },
    // isResponsable: { type: Boolean, required: true, default: false },
    responsableFor: [{ type: mongoose.Types.ObjectId, ref: "User" }],
    codeResponsable: { type: String },
    responsable: { type: mongoose.Types.ObjectId, ref: "User" },
    responsableType: { type: String, enum: ["B2B", "B2C"] },
    instructorType: { type: String, enum: ["Permanent", "Vacataire"] },
    coporationName: { type: String },
    coporationSerialNumber: { type: String },
    siteWeb: { type: String, maxlength: 100 },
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
    country: { type: String },
    city: { type: String },
    cin: { type: String, maxlength: 30 },
    passeport: { type: String, maxlength: 30 },
    bank: { type: String },
    cnssNumber: { type: String, maxlength: 30 },
    firstLogin: { type: Number, required: true, default: 0 },
    rib: { type: String, maxlength: 30 },
    classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseCenter" }], // in case that our user is an instructor he needs an array of the classes that he teach them...
    classe: { type: mongoose.Types.ObjectId, ref: "ClasseFaculty" }, // in case the user role is a student he need to belong to a class
    subjects: [{ type: mongoose.Types.ObjectId, ref: "SubjectType" }],
    parcour: { type: mongoose.Types.ObjectId, ref: "Parcours" },
    planning: { type: mongoose.Types.ObjectId, ref: "InstructorPlanning" },

    //-----------------------------------------------------------------------commercial-special-fields
    addedEnterprises: [{ type: mongoose.Types.ObjectId, ref: "Enterprise" }], // list of enterprises added by this `commercial`

    //-----------------------------------------------------------------------mobile-special-fields
    fcmToken: { type: String }, //a mobile device token used to identify the user's device
    facility: { type: mongoose.Types.ObjectId, ref: "Facility" },
    ownedFacilities: [{ type: mongoose.Types.ObjectId, ref: "Facility" }],
    files: [{ type: String }],
    sessions: [{ type: mongoose.Types.ObjectId, ref: "Session" }],

    // One User Has Many Events
    events: [{ type: Schema.Types.ObjectId, ref: "Event" }],
    avaibility: [{ type: mongoose.Types.ObjectId, ref: "SessionFaculty" }],
    sessionId: { type: String },
    // which pages or buttons he can the user accesss in. role = "utilisateur"
    rule: { type: mongoose.Types.ObjectId, ref: "Rule" },
    barcode: { type: String }, // Field for storing Base64 encoded barcode
    uniqueNumber: { type: Number, unique: true },
  },
  { timestamps: true }
)

userSchema.pre('save', async function (next) {
  try {
    if (!this.referralCode) {
      this.referralCode = uuidv4();
    }

    // Generate uniqueNumber only if not already set
    if (this.isNew && !this.uniqueNumber) {
      let lastUser = await this.constructor.findOne({}).sort({ uniqueNumber: -1 }).select('uniqueNumber');
      this.uniqueNumber = lastUser ? lastUser.uniqueNumber + 1 : 1;
    }

    next();
  } catch (error) {
    next(error);
  }
});
/* userSchema.pre("deleteOne", { document: true, query: false }, async function (next) {
  try {
    await mongoose.model("Planing").deleteMany({ _id: { $in: this.planings } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
}); */

/* userSchema.pre("deleteMany", { document: false, query: true }, async function (next) {
  try {
    const planingModel = mongoose.model("Planing");
    const users = await this.model.find(this.getQuery());
    const planingsIds = users.reduce((ids, user) => {
      return ids.concat(user.planings.map(id => id));
    }, []);
    await planingModel.deleteMany({ _id: { $in: planingsIds.map(id => new mongoose.Types.ObjectId(id)) } });
    next();
  } catch (error) {
    console.error(error);
    next(error);
  }
}) */

module.exports = mongoose.model("User", userSchema, "users", { strict: false })
