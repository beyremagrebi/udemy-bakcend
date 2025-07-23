require("dotenv").config()

const express = require("express")
const morgan = require("morgan")

const { routers } = require("./routers")
const mongoose = require("mongoose")
const app = express()
const path = require("path")
const fs = require("fs")


const { populateDefaultHolidays } = require("./global/models/Holidays");

// Start the cron jobs
//cronJobs.scheduleCron()

//---------------------------------------------------------------------------------------------------- check the validty of the json format of the body requests
app.use(express.json({ limit: "Infinity" }))
app.use(express.urlencoded({ limit: "Infinity", extended: true }))
app.use(morgan("dev"))

//---------------------------------------------------------------------------------------------------- CORS
app.use((_req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*")
  res.setHeader("Access-Control-Allow-Headers", "*")
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE")
  next()
})

app.get("/video/:enterpriseId/:filename", (req, res) => {
  const filePath = path.join(
    process.env.UPLOADS_FOLDER,
    `enterprise-${req.params.enterpriseId}`,
    "storage",
    "lesson",
    req.params.filename
  )

  // Check if the file exists
  if (!fs.existsSync(filePath)) {
    return res.status(404).send("File not found")
  }

  const stat = fs.statSync(filePath)
  const fileSize = stat.size
  const range = req.headers.range

  // If range is not provided, send the whole file
  if (!range) {
    res.status(400).send("Requires Range header")
    return
  }

  // Parse the range header
  const matches = range.match(/bytes=(\d+)-(\d*)/)
  if (!matches) {
    return res.status(416).send("Invalid Range")
  }

  const start = parseInt(matches[1], 10)
  const end = matches[2]
    ? parseInt(matches[2], 10)
    : Math.min(start + 10 ** 6, fileSize - 1)

  // Check if the range is valid
  if (start >= fileSize || end >= fileSize) {
    return res.status(416).send("Requested range not satisfiable")
  }

  const contentLength = end - start + 1

  // Set headers before sending the response
  const header = {
    "Content-Range": `bytes ${start}-${end}/${fileSize}`,
    "Accept-Ranges": "bytes",
    "Content-Length": contentLength,
    "Content-Type": "video/mp4",
  }

  res.writeHead(206, header)

  // Create a stream for the file chunk
  const fileStream = fs.createReadStream(filePath, { start, end })

  // Pipe the file stream to the response
  fileStream.pipe(res)
})

//-------------------------------------------------------------------------------------------- STATIC FILES HANDLER
app.use("/", express.static(process.env.UPLOADS_FOLDER))
app.use("/", express.static("public/static/img"))

app.use("/world-countries-and-cities", (_req, res) => {
  res.status(200).json(require("./utils/world-countries-and-cities.json"))
})
app.use("/common-currency", (_req, res) => {
  res.status(200).json(require("./utils/Common-Currency.json"))
})
app.set('view engine', 'ejs');

app.get('/jitsi/:roomName', (req, res) => {
  const { roomName } = req.params;
  const { userRole, userName, userEmail } = req.query; // Get from frontend request

  res.render('jitsi', {
    jitsiDomain: 'sadkbhwp62nt7x.studiffy.com/',
    roomName,
    userRole: userRole || "student",
    userName: userName || "Guest",
    userEmail: userEmail || ""
  });
});


///---------------- GLOBAL ROUTES ----------------///
if (process.env.DEBUG_MODE === "true") app.use("/debug", routers.debug)
app.use(routers.enterprise)
app.use(routers.auth)
app.use(routers.user)
app.use(routers.chat)
app.use(routers.message)
app.use(routers.validator)
app.use(routers.devis)
app.use(routers.invoicesConfig)
app.use(routers.invoices)
app.use(routers.notif)
app.use(routers.facility)
app.use(routers.licence)
app.use(routers.meet)
app.use(routers.scholarityConfig)
app.use(routers.demandeDocument)
app.use(routers.demandeEvent)
app.use(routers.KpiCompany)
app.use(routers.financier)
app.use(routers.kpi)
app.use(routers.settings)
app.use(routers.rules)
app.use("/", routers.files)
app.use("/statistics", routers.statistics)
app.use("/file-manager", routers.fileManager)
app.use("/", routers.support)
app.use("/", routers.expenses)
app.use("/", routers.chargeType)
app.use("/", routers.salary)
app.use("/instructor-plannings", routers.instructorPlanning),
app.use(routers.chatNotification)
app.use("/holidays", routers.holidays)
app.use(routers.deviceInfo)

///---------------- FACULTY ROUTES ----------------///
app.use("/faculty", routers.faculty.domaine)
app.use("/faculty", routers.faculty.formation)
app.use("/faculty", routers.faculty.filiere)
app.use("/faculty", routers.faculty.parcours)
app.use("/faculty", routers.faculty.niveau)
app.use("/faculty", routers.faculty.speciality)
app.use("/faculty", routers.faculty.tronc)
app.use("/faculty", routers.faculty.departement)
app.use("/faculty", routers.faculty.sousPeriode)
app.use("/faculty", routers.faculty.module)
app.use("/faculty", routers.faculty.subject)
app.use("/faculty", routers.faculty.periode)
app.use("/faculty", routers.faculty.classe)
app.use("/faculty", routers.faculty.typeSalle)
app.use("/faculty", routers.faculty.bloc)
app.use("/faculty", routers.faculty.salle)
app.use("/faculty", routers.faculty.attendance)
app.use("/faculty", routers.faculty.projet)
app.use("/faculty", routers.faculty.tache)
app.use("/faculty/subject-types", routers.faculty.subjectType)
app.use("/faculty/teachings", routers.faculty.teaching)
app.use("/faculty/timetables", routers.faculty.timetable)
app.use("/faculty/timetable-configs", routers.faculty.timetableConfig)
app.use("/faculty/sessions", routers.faculty.session)
app.use("/faculty", routers.faculty.lesson)
app.use("/faculty/assignments", routers.faculty.assignment)
app.use("/faculty", routers.faculty.examType)
app.use("/faculty", routers.faculty.formule)
app.use("/faculty", routers.faculty.moyenne)
app.use("/faculty", routers.faculty.releverDeNote)
app.use("/faculty", routers.faculty.parametreDadmission)
app.use("/faculty", routers.faculty.sharedSubject);
app.use("/faculty", routers.faculty.Pointage);
app.use("/faculty", routers.faculty.PointageConfig)
app.use("/faculty", routers.faculty.emploiExam);
app.use("/faculty", routers.faculty.assignment);
app.use("/faculty", routers.faculty.assignmentResponse);
app.use("/faculty", routers.faculty.assignmentResult);
app.use("/faculty", routers.faculty.quiz);
app.use("/faculty", routers.faculty.result);
app.use("/faculty", routers.faculty.payementSharedSubject);

///---------------- TRAINING-CENTER ROUTES ----------------///
app.use("/training-company", routers.trainingCenter.projet)
app.use("/training-company", routers.trainingCenter.tache)
app.use("/training-company", routers.trainingCenter.subject)
app.use("/training-company", routers.trainingCenter.classe)
app.use("/training-company", routers.trainingCenter.lesson)
app.use("/training-company", routers.trainingCenter.attendance)
app.use("/training-company", routers.trainingCenter.quiz)
app.use("/training-company", routers.trainingCenter.result)
app.use("/training-company/timetables", routers.trainingCenter.timetable)
app.use("/training-company/sessions", routers.trainingCenter.session)
app.use("/training-company", routers.trainingCenter.sharedSubject)
app.use("/training-company", routers.trainingCenter.payementSharedSubject)
app.use("/training-company", routers.trainingCenter.assignment)
app.use("/training-company", routers.trainingCenter.assignmentResponse)
app.use("/training-company", routers.trainingCenter.assignmentResult)
app.use("/training-company", routers.trainingCenter.EmploiCentre)

///---------------- LYCEE ROUTES ----------------///
app.use("/lycee", routers.lycee.Pointage);
app.use("/lycee", routers.lycee.PointageConfig)
app.use("/lycee", routers.lycee.projet)
app.use("/lycee", routers.lycee.tache)
app.use("/lycee", routers.lycee.periode);
app.use("/lycee", routers.lycee.sousPeriode);
app.use("/lycee", routers.lycee.bloc);
app.use("/lycee", routers.lycee.typeSalle);
app.use("/lycee", routers.lycee.salle);
app.use("/lycee", routers.lycee.examType);
app.use("/lycee", routers.lycee.formule);
app.use("/lycee", routers.lycee.level);
app.use("/lycee", routers.lycee.parcour);
app.use("/lycee", routers.lycee.section);
app.use("/lycee", routers.lycee.subject);
app.use("/lycee/subject-types", routers.lycee.subjectType)
app.use("/lycee", routers.lycee.classe);
app.use("/lycee", routers.lycee.lesson)
app.use("/lycee/assignments", routers.lycee.assignment)
app.use("/lycee", routers.lycee.assignmentResponse);
app.use("/lycee/timetable-configs",routers.lycee.timetableConfig)
app.use("/lycee/timetables", routers.lycee.timetable)
app.use("/lycee/sessions", routers.lycee.session)
app.use("/lycee", routers.lycee.attendance)
app.use("/lycee", routers.lycee.payementSharedSubject);
app.use("/lycee", routers.lycee.sharedSubject);
app.use("/lycee", routers.lycee.quiz);
app.use("/lycee", routers.lycee.result);





///---------------- COLLEGE ROUTES ----------------///
app.use("/college", routers.college.Pointage);
app.use("/college", routers.college.PointageConfig);
app.use("/college", routers.college.periode);
app.use("/college", routers.college.sousPeriode);
app.use("/college", routers.college.bloc);
app.use("/college", routers.college.typeSalle);
app.use("/college", routers.college.salle);
app.use("/college", routers.college.examType);
app.use("/college", routers.college.formule);
app.use("/college", routers.college.projet)
app.use("/college", routers.college.tache)
app.use("/college", routers.college.level);
app.use("/college", routers.college.subject);
app.use("/college/subject-types", routers.college.subjectType)
app.use("/college", routers.college.classe);
app.use("/college/timetable-configs",routers.college.timetableConfig)
app.use("/college", routers.college.lesson)
app.use("/college/assignments", routers.college.assignment)
app.use("/college", routers.college.assignmentResponse);
app.use("/college/timetables", routers.college.timetable)
app.use("/college/sessions", routers.college.session)
app.use("/college", routers.college.attendance)
app.use("/college", routers.college.payementSharedSubject);
app.use("/college", routers.college.sharedSubject);
app.use("/college", routers.college.quiz);
app.use("/college", routers.college.result);



/// --------- LMS ROUTES --------- ///
app.use('/LMS',routers.lms.class);
app.use('/LMS',routers.lms.course);
app.use('/LMS',routers.lms.module);
app.use('/LMS',routers.lms.lesson);
app.use('/LMS',routers.lms.categorie);
app.use('/LMS',routers.lms.quiz);
app.use('/LMS',routers.lms.responseQuiz);
app.use('/LMS',routers.lms.lessonProgress);


// -------- download Multer
// Route to download file
app.get("/download/:filename", (req, res) => {
  const filename = req.params.filename
  const filepath = path.join(__dirname, "uploads", filename)

  // Check if file exists
  if (fs.existsSync(filepath)) {
    res.download(filepath, filename, (err) => {
      if (err) {
        console.log("File download failed:", err)
        return res.status(500).send("error")
      }
    })
  } else {
    res.status(404).send("File not found")
  }
})

const PORT = process.env.PORT

mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(() => {
    console.log("connection with database success...")
    populateDefaultHolidays();
    app.listen(PORT, () =>
      console.log(`the application is running at port ${PORT}`)
    )
  })
  .catch((error) => {
    console.log(error["message"])
  })

// Handle 404 errors
app.use((_req, res) => {
  res.status(404).json({ message: "Route not found" })
})
