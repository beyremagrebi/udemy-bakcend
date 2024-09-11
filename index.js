require("dotenv").config()

const express = require("express")
const morgan = require("morgan")

const routers = require("./routers")
const mongoose = require("mongoose")
const app = express()
const path = require('path');
const fs = require('fs');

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
if (process.env.DEBUG_MODE === 'true') app.use('/debug', routers.debugRouter)
app.use(routers.enterpriseRouter)
app.use(routers.authRouter)
app.use(routers.userRouter)
app.use(routers.chatRouter)
app.use(routers.messageRouter)
app.use(routers.validatorRouter)
app.use(routers.devisRouter)
app.use(routers.invoicesConfigRouter)
app.use(routers.invoicesRouter)
app.use(routers.notifRouter)
app.use(routers.facilityRouter)
app.use(routers.licenceRouter)
app.use(routers.meetRouter)
app.use(routers.scholarityConfigRouter)
app.use(routers.demandeDocumentRouter)
app.use(routers.demandeEventRouter)
app.use(routers.KpiCompanyRouter)
app.use(routers.financierRouter)
app.use(routers.kpiRouter)
app.use(routers.tacheRouter)
app.use(routers.gestionProjetRouter)
app.use(routers.settingsRouter)
app.use(routers.rulesRouter)
app.use("/", routers.filesRouter)
app.use("/documents", routers.userDocumentRouter)
app.use("/statistics", routers.statisticsRouter)
app.use("/file-manager", routers.fileManagerRouter)
app.use("/", routers.supportRouter)
app.use("/", routers.expensesRoutes)
app.use("/", routers.chargeTypeRoutes)
app.use("/", routers.salaryRoutes)

///---------------- FACULTY ROUTES ----------------///
app.use("/faculty", routers.domaineFacultyRouter)
app.use("/faculty", routers.formationFacultyRouter)
app.use("/faculty", routers.filiereFacultyRouter)
app.use("/faculty", routers.parcoursFacultyRouter)
app.use("/faculty", routers.niveauFacultyRouter)
app.use("/faculty", routers.specialityFacultyRouter)
app.use("/faculty", routers.troncFacultyRouter)
app.use("/faculty", routers.departementFacultyRouter)
app.use("/faculty", routers.sousPeriodeFacultyRouter)
app.use("/faculty", routers.moduleFacultyRouter)
app.use("/faculty", routers.subjectFacultyRouter)
app.use("/faculty", routers.periodeFacultyRouter)
app.use("/faculty", routers.classeFacultyRouter)
app.use("/faculty", routers.typeSalleFacultyRouter)
app.use("/faculty", routers.blocFacultyRouter)
app.use("/faculty", routers.salleFacultyRouter)
app.use("/faculty", routers.attendanceFacultyRouter)
app.use("/faculty", routers.projetFacultyFacultyRouter)
app.use("/faculty", routers.tacheFacultyFacultyRouter)
app.use("/faculty/subject-types", routers.subjectTypeFacultyRouter)
app.use("/faculty/teachings", routers.teachingFacultyRouter)
app.use("/faculty/timetables", routers.timetableFacultyRouter)
app.use("/faculty/sessions", routers.sessionFacultyRouter)
app.use("/faculty/plannings", routers.planningFacultyRouter)
app.use("/faculty", routers.lessonFacultyRouter)
app.use("/faculty/assignments", routers.assignmentFacultyRouter)
app.use("/faculty", routers.examTypeRouter);
app.use("/faculty", routers.formuleRoutes);
app.use("/faculty", routers.moyenneRoutes);
app.use("/faculty", routers.releverDeNoteRoutes);
app.use("/faculty", routers.parametreDadmissionRoutes);

///---------------- TRAINING-CENTER ROUTES ----------------///
app.use("/training-company", routers.projeCentreFormationTrainingCenterRouter)
app.use("/training-company", routers.tacheCentreFormationTrainingCenterRouter)
app.use("/training-company", routers.subjectTrainingCenterRouter)
app.use("/training-company", routers.classeTrainingCenterRouter)
app.use("/training-company", routers.lessonTrainingCenterRouter)
app.use("/training-company", routers.attendanceTrainingCenterRouter)
app.use("/training-company", routers.quizTrainingCenterRouter)
app.use("/training-company", routers.resultTrainingCenterRouter)
app.use("/training-company/timetables", routers.timetableTrainingCenterRouter)


// -------- download Multer 
// Route to download file
app.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filepath = path.join(__dirname, 'uploads', filename);

  // Check if file exists
  if (fs.existsSync(filepath)) {
    res.download(filepath, filename, (err) => {
      if (err) {
        console.log('File download failed:', err);
        return res.status(500).send('error')
      }
    });
  } else {
    res.status(404).send('File not found');
  }
});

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
