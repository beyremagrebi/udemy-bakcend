const express = require("express");
const mongoose = require("mongoose");
const morgan = require("morgan");

const swaggerUi = require("swagger-ui-express");
const path = require("path");
require("dotenv").config();
const entrepriseRoutes = require("./global/routes/enterpriseRoutes.js");
const authRoutes = require("./global/routes/authRoutes.js");
const swaggerDocument = require("./swagger.json");
const userRoutes = require("./global/routes/userRoutes");

const salleRoute = require("./global/routes/salleRoute");
const departementRoute = require("./global/routes/derparmentRoutes");
const postRoutes = require("./global/routes/postRoutes");

const classeRoutes = require("./global/routes/classeRoutes.js");
const subjectRoutes = require("./global/routes/subjectRoutes.js");
const chatRoutes = require("./global/routes/chatRoutes");
const messageRoutes = require("./global/routes/messageRoutes");

const specialityRoutes = require("./global/routes/specialityRoutes");
const levelRoutes = require("./global/routes/levelRoutes");
const moduleRoutes = require("./global/routes/moduleRoutes");

const validatorRoutes = require("./global/routes/validatorRoutes");
const devisRoutes = require("./global/routes/devisRoutes.js");
const invoicesConfigRoutes = require("./global/routes/invoicesConfigRoutes");
const invoicesRoutes = require("./global/routes/invoicesRoutes");
const notifRoutes = require("./global/routes/notifRoutes");

const facilityRoute = require("./global/routes/facilityRoutes");
const lessonRoute = require("./faculty/routes/lessonRoutes.js");
const domaineRoute = require("./global/routes/domaineRoutes");
const semesterRoutes = require("./global/routes/semesterRoutes");
const licenceRoutes = require("./global/routes/licenceRoutes");
const plainRoutes = require("./global/routes/planRoutes");
const periodRoutes = require("./global/routes/periodRoutes.js");

const scholarityConfigRoutes = require("./global/routes/scholarity/scholarityConfigRoutes.js");
const domainFacultyRoutes = require("./faculty/routes/domaineRoutes.js");
const formationFacultyRoutes = require("./faculty/routes/formationRoutes.js");
const filiereFacultyRoutes = require("./faculty/routes/filiereRoutes.js");
const parcoursFacultyRoutes = require("./faculty/routes/parcoursRoutes.js");
const niveauFacultyRoutes = require("./faculty/routes/niveauRoutes.js");
const specialiteFacultyRoutes = require("./faculty/routes/specialityRoutes.js");
const troncFacultyRoutes = require("./faculty/routes/troncRoutes.js");
const departementFacultyRoutes = require("./faculty/routes/departementRoutes.js");
const sousPeriodeFacultyRoutes = require("./faculty/routes/sousPeriodeRoutes.js");
const moduleFacultyRoutes = require("./faculty/routes/moduleRoutes.js");
const subjectFacultyRoutes = require("./faculty/routes/subjectRoutes.js");
const periodFacultyRoutes = require("./faculty/routes/periodeRoutes.js");
const classeFacultyRoutes = require("./faculty/routes/classeRoutes.js");
const typeSalleFacultyRoutes = require("./faculty/routes/typeSalleRoutes.js");
const blocFacultyRoutes = require("./faculty/routes/blocRoutes.js");
const salleFacultyRoutes = require("./faculty/routes/salleRoutes.js");
const studyMaterialRoutes = require("./global/routes/studyMaterialRoutes.js")
const attendanceFacultyRoutes = require('./faculty/routes/attendanceRoutes.js');

const filesRoutes = require("./global/routes/filesRoutes.js");

//const eventsRoutes = require("./routes/Events/eventsRouter.js");
const demandeRoutes = require("./global/routes/demandeDocumentRoutes.js");
const eventRoutes = require("./global/routes/demandeEventRoutes.js");
const kpicompanyRoutes = require ("./global/routes/KpiCompanyRoutes.js")

const financierRoutes = require("./global/routes/financierRoutes.js");
const kpiRoutes = require("./global/routes/kpiRoutes.js")

const tacheRoutes = require("./global/routes/CommercialCompany/tacheRoutes.js");
const gestionProjetRoutes = require("./global/routes/CommercialCompany/gestionProjetRoutes.js");
const ProjetFacultyRoutes = require("./faculty/routes/GestionDesProjet/ProjetFacultyRoutes.js");
const TacheFacultyRoutes = require ("./faculty/routes/GestionDesProjet/TacheFacultyRoutes.js");
const ProjetCenterFormationRoutes = require("./training-center/routes/GestionDesProjet/ProjeCentreFormationRoutes.js");
const TacheCentreFormationRoutes = require("./training-center/routes/GestionDesProjet/TacheCentreFormationRoutes.js");
const subjectCenterRoutes = require("./training-center/routes/subjectRoutes.js");
const classeTrainingCompanyRoutes = require("./training-center/routes/classeRoutes.js");
const lessonTrainingCompanyRoutes = require("./training-center/routes/lessonRoutes.js");
const attendanceTrainingCompanyRoutes = require('./training-center/routes/attendanceRoutes.js');
const quizTrainingCompanyRoutes = require('./training-center/routes/quizRoutes.js');
const resultQuizTrainingCompanyRoutes = require('./training-center/routes/resultRoutes.js');
const app = express();

//---------------------------------------------------------------------------------------------------- check the validty of the json format of the body requests
/* app.use((req, res, next) => {
  bodyParser.json()(req, res, (error) => {
    if (error) {
      console.log(error["message"]);
      return res.status(400).json({ message: error["message"] });
    }
    next();
  });
});
app.use(express.urlencoded({ extended: true })); */
app.use(express.json({ limit: 'Infinity' }));
app.use(express.urlencoded({ limit: 'Infinity', extended: true }));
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
app.use("/", express.static(path.join(__dirname, "./uploads/user-documents")));
app.use("/", express.static(path.join(__dirname, "./uploads/lesson")));
app.use("/", express.static(path.join(process.env.UPLOADS_FOLDER, "lesson")));
app.use("/", express.static(process.env.UPLOADS_FOLDER));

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

//---------------------------------------------------------------------------------------------------- SCHOLARITY ROUTES
app.use(scholarityConfigRoutes);

// ---------------------------------------------------------------------------------------------------- FACULTY ROUTES

// handle all errors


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
app.use("/faculty/subject-types", require("./faculty/routes/subjectTypeRoutes"));
app.use("/faculty/teachings", require("./faculty/routes/teachingRoutes"));
app.use("/faculty/timetables", require("./faculty/routes/timetable/timetableRoutes"));
app.use("/faculty/sessions", require("./faculty/routes/timetable/sessionRoutes"));
app.use("/faculty/plannings", require("./faculty/routes/timetable/planningRoutes"));
app.use("/faculty/lesson", lessonRoute);
app.use("/faculty", attendanceFacultyRoutes);
app.use("/faculty",ProjetFacultyRoutes);
app.use("/faculty",TacheFacultyRoutes)
///---------------------------------------------------------------------------------------------------- Training company ROUTES
app.use("/training-company", classeTrainingCompanyRoutes);
app.use("/training-company", subjectCenterRoutes);
app.use("/training-company", lessonTrainingCompanyRoutes);
app.use("/training-company", attendanceTrainingCompanyRoutes);
app.use("/training-company", quizTrainingCompanyRoutes);
app.use("/training-company", resultQuizTrainingCompanyRoutes);
app.use("/training-company", ProjetCenterFormationRoutes);
app.use("/training-company",TacheCentreFormationRoutes);
//--------------------------------------------------------------------------------------------------------------------------
app.use(scholarityConfigRoutes);

///---------------- GLOBAL ROUTES ----------------///

app.use("/file-manager", require("./global/routes/fileManagerRoutes"));
app.use("/", filesRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument)); //------------------- SWAGGER API DOCUMENTAION
app.use(demandeRoutes); //------------------------------------------------------------------- DEMANDE DOCUMENT ROUTES
app.use(eventRoutes);//------------------- EVENTS ROUTES

app.use('/documents', require("./global/routes/userDocumentRoutes"));
app.use('/assignments', require("./global/routes/assignmentRoutes"));
app.use("/statistics", require("./global/routes/statisticsRoutes"));
app.use("/mobile", require("./global/routes/mobile-routes.js"));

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

// Handle 404 errors
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});