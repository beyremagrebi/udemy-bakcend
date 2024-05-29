const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const morgan = require("morgan");

const swaggerUi = require("swagger-ui-express");
const path = require("path");
require("dotenv").config();
const entrepriseRoutes = require("./routes/enterpriseRoutes.js");
const authRoutes = require("./routes/authRoutes.js");
const swaggerDocument = require("./swagger.json");
const userRoutes = require("./routes/userRoutes");

const salleRoute = require("./routes/salleRoute");
const departementRoute = require("./routes/derparmentRoutes");
const postRoutes = require("./routes/postRoutes");

const classeRoutes = require("./routes/classeRoutes.js");
const subjectRoutes = require("./routes/subjectRoutes.js");
const chatRoutes = require("./routes/chatRoutes");
const messageRoutes = require("./routes/messageRoutes");

const specialityRoutes = require("./routes/specialityRoutes");
const levelRoutes = require("./routes/levelRoutes");
const moduleRoutes = require("./routes/moduleRoutes");

const validatorRoutes = require("./routes/validatorRoutes");
const devisRoutes = require("./routes/devisRoutes.js");
const invoicesConfigRoutes = require("./routes/invoicesConfigRoutes");
const invoicesRoutes = require("./routes/invoicesRoutes");
const notifRoutes = require("./routes/notifRoutes");

const facilityRoute = require("./routes/facilityRoutes");
const lessonRoute = require("./routes/scholarity/faculty/lessonRoutes.js");
const domaineRoute = require("./routes/domaineRoutes");
const semesterRoutes = require("./routes/semesterRoutes");
const licenceRoutes = require("./routes/licenceRoutes");
const plainRoutes = require("./routes/planRoutes");
const periodRoutes = require("./routes/periodRoutes.js");
const planingRoutes = require("./routes/planing/planingRoutes.js");
const planingSettingRoutes = require("./routes/planing/planingSettingRoutes.js");
const sessionRoutes = require("./routes/planing/sessionRoutes.js");


const scholarityConfigRoutes = require("./routes/scholarity/scholarityConfigRoutes.js");
const domainFacultyRoutes = require("./routes/scholarity/faculty/domaineRoutes.js");
const formationFacultyRoutes = require("./routes/scholarity/faculty/formationRoutes.js");
const filiereFacultyRoutes = require("./routes/scholarity/faculty/filiereRoutes.js");
const parcoursFacultyRoutes = require("./routes/scholarity/faculty/parcoursRoutes.js");
const niveauFacultyRoutes = require("./routes/scholarity/faculty/niveauRoutes.js");
const specialiteFacultyRoutes = require("./routes/scholarity/faculty/specialityRoutes.js");
const troncFacultyRoutes = require("./routes/scholarity/faculty/troncRoutes.js");
const departementFacultyRoutes = require("./routes/scholarity/faculty/departementRoutes.js");
const sousPeriodeFacultyRoutes = require("./routes/scholarity/faculty/sousPeriodeRoutes.js");
const moduleFacultyRoutes = require("./routes/scholarity/faculty/moduleRoutes.js");
const subjectFacultyRoutes = require("./routes/scholarity/faculty/subjectRoutes.js");
const periodFacultyRoutes = require("./routes/scholarity/faculty/periodeRoutes.js");
const classeFacultyRoutes = require("./routes/scholarity/faculty/classeRoutes.js");
const typeSalleFacultyRoutes = require("./routes/scholarity/faculty/typeSalleRoutes.js");
const blocFacultyRoutes = require("./routes/scholarity/faculty/blocRoutes.js");
const salleFacultyRoutes = require("./routes/scholarity/faculty/salleRoutes.js");
const sessionFacultyRoutes = require("./routes/scholarity/faculty/emploie/sessionRoutes.js");
const timeTableRoutes = require("./routes/scholarity/faculty/emploie/timeTableSettingsRoutes.js");
const studyMaterialRoutes = require("./routes/studyMaterialRoutes.js")
const attendanceFacultyRoutes = require('./routes/scholarity/faculty/attendanceRoutes.js');




const filesRoutes = require("./routes/filesRoutes.js");

//const eventsRoutes = require("./routes/Events/eventsRouter.js");
const demandeRoutes = require("./routes/demandeDocumentRoutes.js");
const eventRoutes = require("./routes/demandeEventRoutes.js");
const kpicompanyRoutes = require ("./routes/KpiCompanyRoutes.js")

const financierRoutes = require("./routes/financierRoutes.js");
const kpiRoutes = require("./routes/kpiRoutes.js")

const tacheRoutes = require("./routes/CommercialCompany/tacheRoutes.js");
const gestionProjetRoutes = require("./routes/CommercialCompany/gestionProjetRoutes.js");


const subjectCenterRoutes = require("./routes/scholarity/centerFormation/subjectRoutes.js");
const classeTrainingCompanyRoutes = require("./routes/scholarity/centerFormation/classeRoutes.js");
const lessonTrainingCompanyRoutes = require("./routes/scholarity/centerFormation/lessonRoutes.js");
const attendanceTrainingCompanyRoutes = require('./routes/scholarity/centerFormation/attendanceRoutes.js');

const app = express();

//---------------------------------------------------------------------------------------------------- check the validty of the json format of the body requests
app.use((req, res, next) => {
  bodyParser.json()(req, res, (error) => {
    if (error) {
      console.log(error["message"]);
      return res.status(400).json({ message: error["message"] });
    }
    next();
  });
});
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
//---------------------------------------------------------------------------------------------------- CORS
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE"
  );
  next();
});

//-------------------------------------------------------------------------------------------- STATIC FILES HANDLER
app.use("/", express.static(path.join(__dirname, "./uploads")));

// TODO - FILES ACCESS CONTROLE ENDPOINT
/**
 app.use("/files", verifyToken, (req, res, next) => {
   const filePath = req.query.filePath;
   res.status(200).sendFile(path.resolve('files', `enterprise-${req.user.enterprise}`, filePath));
 });
*/

app.use("/world-countries-and-cities", (req, res) => {
  res.status(200).json(require("./utils/world-countries-and-cities.json"));
});
app.use("/common-currency", (req, res) => {
  res.status(200).json(require("./utils/Common-Currency.json"));
});

app.use(authRoutes); //----------------------------------------------------------------------- AUTHENTIFICATION ROUTES
app.use(entrepriseRoutes); //----------------------------------------------------------------- ENTERPRISE ROUTES
app.use(userRoutes); //----------------------------------------------------------------------- USER ROUTES

app.use(salleRoute); //----------------------------------------------------------------------- SALLE ROUTES (CLASSEROM)

app.use(postRoutes); //----------------------------------------------------------------------- PUBLICATION ROUTES

app.use(departementRoute); //----------------------------------------------------------------- DEPARTEMENT ROUTES
app.use(specialityRoutes); //----------------------------------------------------------------- SPECIALITY ROUTES
app.use(levelRoutes); //---------------------------------------------------------------------- LEVEL ROUTES
app.use(classeRoutes); //--------------------------------------------------------------------- CLASSE ROUTES
app.use(moduleRoutes); //--------------------------------------------------------------------  MODULE ROUTES
app.use(subjectRoutes); //-------------------------------------------------------------------- SUBJECT ROUTES
app.use(domaineRoute); //--------------------------------------------------------------------- DOMAINE ROUTES
app.use(semesterRoutes); //------------------------------------------------------------------- SEMESTER ROUTES
app.use(plainRoutes); //---------------------------------------------------------------------- PLAIN ROUTES
app.use(periodRoutes); //--------------------------------------------------------------------- PERIOD ROUTES
app.use(studyMaterialRoutes); //-------------------------------------------------------------- STUDYMATERIAL ROUTES

app.use(chatRoutes); //----------------------------------------------------------------------- CHAT ROUTES
app.use(messageRoutes); //-------------------------------------------------------------------- MESSAGE ROUTES
app.use(notifRoutes); //---------------------------------------------------------------------- Notif Routes

app.use(validatorRoutes); //--------------------------
app.use(devisRoutes); //---------------------------------------------------------------------- DEVIS ROUTES
app.use(invoicesConfigRoutes); //------------------------------------------------------------- INVOICES CONFIG ROUTES
app.use(invoicesRoutes); //------------------------------------------------------------------- INVOICES ROUTES

app.use(facilityRoute);

app.use(licenceRoutes); //------------------------------------------------------------------- INVOICES ROUTES
app.use(planingRoutes); //------------------------------------------------------------------- PLANINIG ROUTES
app.use(planingSettingRoutes); //------------------------------------------------------------------- PLANINIG ROUTES
app.use(sessionRoutes); //------------------------------------------------------------------- SESSION ROUTES

//---------------------------------------------------------------------------------------------------- SCHOLARITY ROUTES
app.use(scholarityConfigRoutes);

// ---------------------------------------------------------------------------------------------------- FACULTY ROUTES
app.use("/faculty", domainFacultyRoutes);
app.use("/faculty", formationFacultyRoutes);
app.use("/faculty", filiereFacultyRoutes);
app.use("/faculty", parcoursFacultyRoutes);
app.use("/faculty", niveauFacultyRoutes);
app.use("/faculty", specialiteFacultyRoutes);
app.use("/faculty", troncFacultyRoutes);
app.use("/faculty", departementFacultyRoutes);
app.use("/faculty", sousPeriodeFacultyRoutes);
app.use("/faculty", moduleFacultyRoutes);
app.use("/faculty", subjectFacultyRoutes);
app.use("/faculty", periodFacultyRoutes);
app.use("/faculty", classeFacultyRoutes);
app.use("/faculty", typeSalleFacultyRoutes);
app.use("/faculty", blocFacultyRoutes);
app.use("/faculty", salleFacultyRoutes);
app.use("/faculty", sessionFacultyRoutes);
app.use("/faculty", timeTableRoutes);
app.use("/faculty", lessonRoute);
app.use("/faculty", attendanceFacultyRoutes);
///---------------------------------------------------------------------------------------------------- Training company ROUTES
app.use("/training-company", classeTrainingCompanyRoutes);
app.use("/training-company", subjectCenterRoutes);
app.use("/training-company", lessonTrainingCompanyRoutes);
app.use("/training-company", attendanceTrainingCompanyRoutes);
//--------------------------------------------------------------------------------------------------------------------------
app.use(scholarityConfigRoutes);

app.use("/", filesRoutes);


app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument)); //------------------- SWAGGER API DOCUMENTAION

app.use(demandeRoutes); //------------------------------------------------------------------- DEMANDE DOCUMENT ROUTES

app.use(eventRoutes);//------------------- EVENTS ROUTES

app.use('/documents', require("./routes/userDocumentRoutes"));
app.use('/assignments', require("./routes/assignmentRoutes"));
app.use("/statistics", require("./routes/statisticsRoutes"));
app.use("/mobile", require("./routes/mobile-routes.js"));

app.use(kpicompanyRoutes) ; //-----------------------------------------------------------//
app.use(tacheRoutes) ;

app.use(gestionProjetRoutes);//---------------------------------------------------------------- GESTION PROJECTS ROUTES

app.use(financierRoutes); //------------------------------------------------------------------- GESTION FINANCIER ROUTES
app.use(kpiRoutes); //------------------------------------------------------------------------- KPI ROUTES

const PORT = process.env.PORT;

mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(() => {
    console.log("connection with database success...");
    app.listen(PORT, () =>
      console.log(`the application is running at port ${PORT}`)
    );
  })
  .catch((error) => {
    console.log(error["message"]);
  });

// for handling Error
// app.use(ErrorHandler);
