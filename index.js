require("dotenv").config()
const swaggerUi = require("swagger-ui-express")

const express = require("express")
const morgan = require("morgan")

const cronJobs = require("./utils/CronJobs")
const mongoose = require("mongoose")
const swaggerDocument = require("./swagger.json")
const fs = require("node:fs")
const app = express()

// Start the cron jobs
//cronJobs.scheduleCron()

//---------------------------------------------------------------------------------------------------- check the validty of the json format of the body requests
app.use(express.json({ limit: "Infinity" }))
app.use(express.urlencoded({ limit: "Infinity", extended: true }))
app.use(morgan("dev"))

//---------------------------------------------------------------------------------------------------- CORS
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*")
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization",
  )
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE",
  )
  next()
})

// Middleware to log requests into a file
app.use((req, res, next) => {
  const log = `${req.method} ${req.originalUrl} ${new Date().toISOString()}\n`;
  fs.appendFileSync("requests.log", log);
  next();
});

//-------------------------------------------------------------------------------------------- STATIC FILES HANDLER
app.use("/", express.static(process.env.UPLOADS_FOLDER))
app.use("/", express.static("public/static/img"))

app.use("/world-countries-and-cities", (req, res) => {
  res.status(200).json(require("./utils/world-countries-and-cities.json"))
})
app.use("/common-currency", (req, res) => {
  res.status(200).json(require("./utils/Common-Currency.json"))
})

///---------------- GLOBAL ROUTES ----------------///
app.use(require("./global/routes/enterpriseRoutes.js").getRouter())
app.use(require("./global/routes/authRoutes.js").getRouter())
app.use(require("./global/routes/userRoutes").getRouter())
app.use(require("./global/routes/salleRoute").getRouter())
app.use(require("./global/routes/derparmentRoutes").getRouter())
app.use(require("./global/routes/postRoutes").getRouter())
app.use(require("./global/routes/classeRoutes.js").getRouter())
app.use(require("./global/routes/subjectRoutes.js").getRouter())
app.use(require("./global/routes/chatRoutes").getRouter())
app.use(require("./global/routes/messageRoutes").getRouter())
app.use(require("./global/routes/specialityRoutes").getRouter())
app.use(require("./global/routes/levelRoutes").getRouter())
app.use(require("./global/routes/moduleRoutes").getRouter())
app.use(require("./global/routes/validatorRoutes").getRouter())
app.use(require("./global/routes/devisRoutes.js").getRouter())
app.use(require("./global/routes/invoicesConfigRoutes").getRouter())
app.use(require("./global/routes/invoicesRoutes").getRouter())
app.use(require("./global/routes/notifRoutes").getRouter())
app.use(require("./global/routes/facilityRoutes").getRouter())
app.use(require("./global/routes/domaineRoutes").getRouter())
app.use(require("./global/routes/semesterRoutes").getRouter())
app.use(require("./global/routes/licenceRoutes").getRouter())
app.use(require("./global/routes/planRoutes").getRouter())
app.use(require("./global/routes/periodRoutes.js").getRouter())
app.use(require("./global/routes/meetRoutes.js").getRouter())
app.use(require("./global/routes/scholarity/scholarityConfigRoutes.js").getRouter())
app.use(require("./global/routes/studyMaterialRoutes.js").getRouter())
app.use(require("./global/routes/demandeDocumentRoutes.js").getRouter())
app.use(require("./global/routes/demandeEventRoutes.js").getRouter())
app.use(require("./global/routes/KpiCompanyRoutes.js").getRouter())
app.use(require("./global/routes/financierRoutes.js").getRouter())
app.use(require("./global/routes/kpiRoutes.js").getRouter())
app.use(require("./global/routes/CommercialCompany/tacheRoutes.js").getRouter())
app.use(require("./global/routes/CommercialCompany/gestionProjetRoutes.js").getRouter())
app.use(require("./global/routes/settingsRoutes").getRouter())
app.use("/", require("./global/routes/filesRoutes.js").getRouter())
app.use("/documents", require("./global/routes/userDocumentRoutes").getRouter())
app.use("/assignments", require("./global/routes/assignmentRoutes").getRouter())
app.use("/statistics", require("./global/routes/statisticsRoutes").getRouter())
app.use("/file-manager", require("./global/routes/fileManagerRoutes").getRouter())
app.use("/",require("./global/routes/supportRoutes").getRouter())
///---------------- FACULTY ROUTES ----------------///
app.use("/faculty", require("./faculty/routes/domaineRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/formationRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/filiereRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/parcoursRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/niveauRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/specialityRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/troncRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/departementRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/sousPeriodeRoutes.js").getRouter())
app.use("/faculty", (require("./faculty/routes/moduleRoutes.js")).getRouter())
app.use("/faculty", require("./faculty/routes/subjectRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/periodeRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/classeRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/typeSalleRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/blocRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/salleRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/attendanceRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/GestionDesProjet/ProjetFacultyRoutes.js").getRouter())
app.use("/faculty", require("./faculty/routes/GestionDesProjet/TacheFacultyRoutes.js").getRouter())
app.use("/faculty/subject-types", require("./faculty/routes/subjectTypeRoutes").getRouter())
app.use("/faculty/teachings", require("./faculty/routes/teachingRoutes").getRouter())
app.use("/faculty/timetables", require("./faculty/routes/timetable/timetableRoutes").getRouter())
app.use("/faculty/sessions", require("./faculty/routes/timetable/sessionRoutes").getRouter())
app.use("/faculty/plannings", require("./faculty/routes/timetable/planningRoutes").getRouter())
app.use("/faculty/lesson", require("./faculty/routes/lessonRoutes.js").getRouter())

///---------------- TRAINING-CENTER ROUTES ----------------///
app.use("/training-company", require("./training-center/routes/GestionDesProjet/ProjeCentreFormationRoutes.js").getRouter())
app.use("/training-company", require("./training-center/routes/GestionDesProjet/TacheCentreFormationRoutes.js").getRouter())
app.use("/training-company", require("./training-center/routes/subjectRoutes.js").getRouter())
app.use("/training-company", require("./training-center/routes/classeRoutes.js").getRouter())
app.use("/training-company", require("./training-center/routes/lessonRoutes.js").getRouter())
app.use("/training-company", require("./training-center/routes/attendanceRoutes.js").getRouter())
app.use("/training-company", require("./training-center/routes/quizRoutes.js").getRouter())
app.use("/training-company", require("./training-center/routes/resultRoutes.js").getRouter())
app.use("/training-company/timetables", require("./training-center/routes/timetable/timetableRoutes.js").getRouter())

//----------------- SWAGGER API DOCUMENTATION -----------------//
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument))

const PORT = process.env.PORT

mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(() => {
    console.log("connection with database success...")

    app.listen(PORT, () =>
      console.log(`the application is running at port ${PORT}`),
    )
  })
  .catch((error) => {
    console.log(error["message"])
  })

// Handle 404 errors
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" })
})
