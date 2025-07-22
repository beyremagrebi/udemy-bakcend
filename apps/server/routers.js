exports.routers = {
  ///---------------- GLOBAL ROUTES ----------------///
  debug: require("./global/routes/debugRoutes.js").getRouter(),
  enterprise: require("./global/routes/enterpriseRoutes.js").getRouter(),
  auth: require("./global/routes/authRoutes.js").getRouter(),
  user: require("./global/routes/userRoutes.js").getRouter(),
  chat: require("./global/routes/chatRoutes.js").getRouter(),
  message: require("./global/routes/messageRoutes.js").getRouter(),
  validator: require("./global/routes/validatorRoutes.js").getRouter(),
  devis: require("./global/routes/devisRoutes.js").getRouter(),
  invoicesConfig: require("./global/routes/invoicesConfigRoutes.js").getRouter(),
  invoices: require("./global/routes/invoicesRoutes.js").getRouter(),
  notif: require("./global/routes/notifRoutes.js").getRouter(),
  facility: require("./global/routes/facilityRoutes.js").getRouter(),
  licence: require("./global/routes/licenceRoutes.js").getRouter(),
  meet: require("./global/routes/meetRoutes.js").getRouter(),
  scholarityConfig:
    require("./global/routes/scholarity/scholarityConfigRoutes.js").getRouter(),
  demandeDocument:
    require("./global/routes/demandeDocumentRoutes.js").getRouter(),
  demandeEvent: require("./global/routes/demandeEventRoutes.js").getRouter(),
  KpiCompany: require("./global/routes/KpiCompanyRoutes.js").getRouter(),
  financier: require("./global/routes/financierRoutes.js").getRouter(),
  kpi: require("./global/routes/kpiRoutes.js").getRouter(),
  settings: require("./global/routes/settingsRoutes.js").getRouter(),
  rules: require("./global/routes/rulesRoutes.js").getRouter(),
  files: require("./global/routes/filesRoutes.js").getRouter(),
  statistics: require("./global/routes/statisticsRoutes.js").getRouter(),
  fileManager: require("./global/routes/fileManagerRoutes.js").getRouter(),
  support: require("./global/routes/supportRoutes.js").getRouter(),
  expenses: require("./global/routes/expensesRoutes.js").getRouter(),
  chargeType: require("./global/routes/chargeTypeRoutes.js").getRouter(),
  salary: require("./global/routes/salaryRoutes.js").getRouter(),
  instructorPlanning: require("./global/routes/instructorPlanningRoutes.js").getRouter(),
  chatNotification: require("./global/routes/chatNotificationRoutes.js").getRouter(),
  holidays: require('./global/routes/holidayRoutes.js').getRouter(),
  deviceInfo:require('./global/routes/deviceInfoRoutes.js').getRouter(),

  ///---------------- FACULTY ROUTERS ----------------///
  faculty: {
    domaine: require("./faculty/routes/domaineRoutes.js").getRouter(),
    formation: require("./faculty/routes/formationRoutes.js").getRouter(),
    filiere: require("./faculty/routes/filiereRoutes.js").getRouter(),
    parcours: require("./faculty/routes/parcoursRoutes.js").getRouter(),
    niveau: require("./faculty/routes/niveauRoutes.js").getRouter(),
    speciality: require("./faculty/routes/specialityRoutes.js").getRouter(),
    tronc: require("./faculty/routes/troncRoutes.js").getRouter(),
    departement: require("./faculty/routes/departementRoutes.js").getRouter(),
    sousPeriode: require("./faculty/routes/sousPeriodeRoutes.js").getRouter(),
    module: require("./faculty/routes/moduleRoutes.js").getRouter(),
    subject: require("./faculty/routes/subjectRoutes.js").getRouter(),
    periode: require("./faculty/routes/periodeRoutes.js").getRouter(),
    classe: require("./faculty/routes/classeRoutes.js").getRouter(),
    typeSalle: require("./faculty/routes/typeSalleRoutes.js").getRouter(),
    bloc: require("./faculty/routes/blocRoutes.js").getRouter(),
    salle: require("./faculty/routes/salleRoutes.js").getRouter(),
    attendance: require("./faculty/routes/attendanceRoutes.js").getRouter(),
    projet:
      require("./faculty/routes/GestionDesProjet/ProjetFacultyRoutes.js").getRouter(),
    tache:
      require("./faculty/routes/GestionDesProjet/TacheFacultyRoutes.js").getRouter(),
    subjectType: require("./faculty/routes/subjectTypeRoutes.js").getRouter(),
    teaching: require("./faculty/routes/teachingRoutes.js").getRouter(),
    timetable:
      require("./faculty/routes/timetable/timetableRoutes.js").getRouter(),
    timetableConfig:
      require("./faculty/routes/timetable/timetableConfigRoutes.js").getRouter(),
    session: require("./faculty/routes/timetable/sessionRoutes.js").getRouter(),
    lesson: require("./faculty/routes/lessonRoutes.js").getRouter(),
    examType: require("./faculty/routes/examTypeRoutes.js").getRouter(),
    formule: require("./faculty/routes/formuleRoutes.js").getRouter(),
    moyenne: require("./faculty/routes/moyenneRoutes.js").getRouter(),
    releverDeNote: require("./faculty/routes/releverDeNoteRoutes.js").getRouter(),
    parametreDadmission: require("./faculty/routes/parametreDadmissionRoutes.js").getRouter(),
    sharedSubject: require("./faculty/routes/sharedSubjectRoutes.js").getRouter(),
    Pointage: require("./faculty/routes/timetable/pointageRoutes.js").getRouter(),
    // exams: require('./faculty/routes/exams_result/examRoutes.js').getRouter(),
    // responseExam: require('./faculty/routes/exams_result/responseExamsRoutes.js').getRouter(),
    // resultExams: require('./faculty/routes/exams_result/resultRoutes.js').getRouter(),
    assignment: require('./faculty/routes/assignments/assignmentRoutes.js').getRouter(),
    assignmentResponse: require('./faculty/routes/assignments/assignmentResponseRoutes.js').getRouter(),
    assignmentResult: require('./faculty/routes/assignments/assignmentResultsRoutes.js').getRouter(),
    PointageConfig: require("./faculty/routes/timetable/pointageConfigRoutes.js").getRouter(),
    emploiExam: require('./faculty/routes/emploiExamRoutes.js').getRouter(),
    quiz: require('./faculty/routes/quizRoutes.js').getRouter(),
    result: require('./faculty/routes/resultRoutes.js').getRouter(),
    payementSharedSubject: require('./faculty/routes/payementSharedSubjectRoutes.js').getRouter(),
  },

  ///---------------- TRAINING-CENTER ROUTES ----------------///
  trainingCenter: {
    projet:
      require("./training-center/routes/GestionDesProjet/ProjeCentreFormationRoutes.js").getRouter(),
    tache:
      require("./training-center/routes/GestionDesProjet/TacheCentreFormationRoutes.js").getRouter(),
    subject: require("./training-center/routes/subjectRoutes.js").getRouter(),
    classe: require("./training-center/routes/classeRoutes.js").getRouter(),
    lesson: require("./training-center/routes/lessonRoutes.js").getRouter(),
    attendance:
      require("./training-center/routes/attendanceRoutes.js").getRouter(),
    quiz: require("./training-center/routes/quizRoutes.js").getRouter(),
    result: require("./training-center/routes/resultRoutes.js").getRouter(),
    timetable:
      require("./training-center/routes/timetable/timetableRoutes.js").getRouter(),
    session:
      require("./training-center/routes/timetable/sessionRoutes.js").getRouter(),
    sharedSubject:
      require("./training-center/routes/sharedSubject.js").getRouter(),
    payementSharedSubject:
      require("./training-center/routes/payementSharedSubjectRoutes.js").getRouter(),
    // exams: require('./training-center/routes/exams_result/examRoutes.js').getRouter(),
    // resultExams: require('./training-center/routes/exams_result/resultRoutes.js').getRouter(),
    assignment: require('./training-center/routes/assignment/assignmentRoutes.js').getRouter(),
    assignmentResponse: require('./training-center/routes/assignment/assignmentResponseRoutes.js').getRouter(),
    assignmentResult: require('./training-center/routes/assignment/assignmentResultRoutes.js').getRouter(),
    EmploiCentre:require("./training-center/routes/EmploiCentreRoutes.js").getRouter(),

  },
  ///---------------- Lycee ROUTES ----------------///

  lycee: {
    PointageConfig: require('./Lycee/routes/timetable/pointageConfigRoutes.js').getRouter(),
    Pointage: require('./Lycee/routes/timetable/pointageRoutes.js').getRouter(),
    projet: require('./Lycee/routes/GestionDesProjet/ProjetLyceeRoutes.js').getRouter(),
    tache: require('./Lycee/routes/GestionDesProjet/TacheLyceeRoutes.js').getRouter(),
    periode: require('./Lycee/routes/PlanDetude/parametre/periodeRoutes.js').getRouter(),
    sousPeriode: require('./Lycee/routes/PlanDetude/parametre/sousPeriodeRoutes.js').getRouter(),
    bloc: require('./Lycee/routes/PlanDetude/parametre/blocRoutes.js').getRouter(),
    typeSalle: require('./Lycee/routes/PlanDetude/parametre/typeSalleRoutes.js').getRouter(),
    salle: require('./Lycee/routes/PlanDetude/parametre/salleRoutes.js').getRouter(),
    examType: require('./Lycee/routes/PlanDetude/parametre/examTypeRoutes.js').getRouter(),
    formule: require('./Lycee/routes/PlanDetude/parametre/formuleRoutes.js').getRouter(),
    level: require('./Lycee/routes/PlanDetude/levelRoutes.js').getRouter(),
    parcour: require('./Lycee/routes/PlanDetude/parcourRoutes.js').getRouter(),
    section: require('./Lycee/routes/PlanDetude/sectionRoutes.js').getRouter(),
    subject: require('./Lycee/routes/PlanDetude/subjectRoutes.js').getRouter(),
    subjectType: require("./Lycee/routes/subjectTypeRoutes.js").getRouter(),
    classe: require('./Lycee/routes/PlanDetude/classeRoutes.js').getRouter(),
    timetableConfig:require("./Lycee/routes/timetable/TimetableConfigRoutes.js").getRouter(),
    lesson: require("./Lycee/routes/lessonRoutes.js").getRouter(),
    assignment: require('./Lycee/routes/assignments/assignmentRoutes.js').getRouter(),
    assignmentResponse: require('./Lycee/routes/assignments/assignmentResponseRoutes.js').getRouter(),
    timetable:require("./Lycee/routes/timetable/TimetableRoutes.js").getRouter(),
    session: require("./Lycee/routes/timetable/sessionRoutes.js").getRouter(),
    attendance: require("./Lycee/routes/attendance/attendanceRoutes.js").getRouter(),
    sharedSubject: require("./Lycee/routes/sharedSubjectRoutes.js").getRouter(),
    payementSharedSubject: require('./Lycee/routes/payementSharedSubjectRoutes.js').getRouter(),
    quiz: require('./Lycee/routes/quizRoutes.js').getRouter(),
    result: require('./Lycee/routes/resultRoutes.js').getRouter(),




  },
  ///---------------- College ROUTES ----------------///
  college: {
    PointageConfig: require('./College/routes/timetable/pointageConfigRoutes.js').getRouter(),
    Pointage: require('./College/routes/timetable/pointageRoutes.js').getRouter(),
    periode: require('./College/routes/PlanDetude/parametre/periodeRoutes.js').getRouter(),
    sousPeriode: require('./College/routes/PlanDetude/parametre/sousPeriodeRoutes.js').getRouter(),
    bloc: require('./College/routes/PlanDetude/parametre/blocRoutes.js').getRouter(),
    typeSalle: require('./College/routes/PlanDetude/parametre/typeSalleRoutes.js').getRouter(),
    salle: require('./College/routes/PlanDetude/parametre/salleRoutes.js').getRouter(),
    examType: require('./College/routes/PlanDetude/parametre/examTypeRoutes.js').getRouter(),
    formule: require('./College/routes/PlanDetude/parametre/formuleRoutes.js').getRouter(),
    projet: require('./College/routes/GestionDesProjet/ProjetCollegeRoutes.js').getRouter(),
    tache: require('./College/routes/GestionDesProjet/TacheCollegeRoutes.js').getRouter(),
    level: require('./College/routes/PlanDetude/levelRoutes.js').getRouter(),
    subject: require('./College/routes/PlanDetude/subjectRoutes.js').getRouter(),
    subjectType: require("./College/routes/subjectTypeRoutes.js").getRouter(),
    classe: require('./College/routes/PlanDetude/classeRoutes.js').getRouter(),
    timetableConfig: require("./College/routes/timetable/timetableConfigRoutes.js").getRouter(),
    lesson: require("./College/routes/lessonRoutes.js").getRouter(),
    assignment: require('./College/routes/assignments/assignmentRoutes.js').getRouter(),
    assignmentResponse: require('./College/routes/assignments/assignmentResponseRoutes.js').getRouter(),
    timetable:require("./College/routes/timetable/TimetableRoutes.js").getRouter(),
    session: require("./College/routes/timetable/sessionRoutes.js").getRouter(),
    attendance: require("./College/routes/attendance/attendanceRoutes.js").getRouter(),
    sharedSubject: require("./College/routes/sharedSubjectRoutes.js").getRouter(),
    payementSharedSubject: require('./College/routes/payementSharedSubjectRoutes.js').getRouter(),
    quiz: require('./College/routes/quizRoutes.js').getRouter(),
    result: require('./College/routes/resultRoutes.js').getRouter(),



  },
  lms:{
    class:require('./lms/routes/class-routes.js').getRouter()
  }
}
