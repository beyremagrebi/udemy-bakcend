const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const scholarityConfigSchema = new Schema({
  facilityId: { type: mongoose.Types.ObjectId, ref: 'Facility' },
  enterpriseId: { type: mongoose.Types.ObjectId, ref: 'Enterprise' }
}, { timestamps: true });


const ScholarityConfig = mongoose.model("ScholarityConfig", scholarityConfigSchema, "scholaritiesConfigs", { strict: false });


const UniversityScholarityConfig = ScholarityConfig.discriminator('faculty', new Schema({
  domaines: [{ type: mongoose.Types.ObjectId, ref: 'DomaineFaculty' }],
  departements: [{ type: mongoose.Types.ObjectId, ref: 'DepartementFaculty' }],
  formations: [{ type: mongoose.Types.ObjectId, ref: 'Formation' }],
  filieres: [{ type: mongoose.Types.ObjectId, ref: 'Filiere' }],
  niveaux: [{ type: mongoose.Types.ObjectId, ref: 'LevelAndFiliere' }],
  parcours: [{ type: mongoose.Types.ObjectId, ref: 'Parcours' }],
  specialities: [{ type: mongoose.Types.ObjectId, ref: 'specialityFaculty' }],
  troncs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'troncFaculty' }],
  sousPeriodes: [{ type: mongoose.Types.ObjectId, ref: 'SousPeriode' }],
  periodes: [{ type: mongoose.Types.ObjectId, ref: "PeriodFaculty" }],
  modules: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Module' }],
  subjects: [{ type: mongoose.Types.ObjectId, ref: "SubjectFaculty" }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseFaculty" }],
  typeSalles: [{ type: mongoose.Types.ObjectId, ref: 'TypeSalleFaculty' }],
  blocs: [{ type: mongoose.Types.ObjectId, ref: 'BlocFaculty' }],
  salles: [{ type: mongoose.Types.ObjectId, ref: 'SalleFaculty' }],
  attendances: [{ type: mongoose.Types.ObjectId, ref: "AttendanceFaculty" }],
  projet: [{ type: mongoose.Types.ObjectId, ref: "GestionProjetFaculty" }],
  examTypes: [{ type: mongoose.Types.ObjectId, ref: "ExamTypeFaculty" }],
  formules: [{ type: mongoose.Types.ObjectId, ref: "FormuleFaculty" }],
  releverDeNotes: [{ type: mongoose.Types.ObjectId, ref: "ReleverDeNoteFaculty" }],
  parametreDadmission: [{ type: mongoose.Types.ObjectId, ref: "ParametreDadmission" }],
  quizzes: [{ type: mongoose.Types.ObjectId, ref: "QuizFaculty" }],
  results: [{ type: mongoose.Types.ObjectId, ref: "ResultFaculty" }],
  sharedSubjects: [{ type: mongoose.Types.ObjectId, ref: "SharedSubjectFaculty" }],

}));

// Center of Formation Configuration Schema and Model
const CenterFormationConfig = ScholarityConfig.discriminator('center', new Schema({
  subjects: [{ type: mongoose.Types.ObjectId, ref: "SubjectCenter" }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseCenter" }],
  attendances: [{ type: mongoose.Types.ObjectId, ref: "AttendanceCenter" }],
  quizzes: [{ type: mongoose.Types.ObjectId, ref: "QuizCenter" }],
  results: [{ type: mongoose.Types.ObjectId, ref: "ResultCenter" }],
  projet: [{ type: mongoose.Types.ObjectId, ref: "GestionProjetCenterFormation" }],
  sharedSubjects: [{ type: mongoose.Types.ObjectId, ref: "SharedSubject" }],
}));
// Lycee Configuration Schema and Model

const LyceeConfig = ScholarityConfig.discriminator('lycee', new Schema({
  pointage: [{ type: mongoose.Types.ObjectId, ref: "PointageLycee" }],
  pointageConfig: [{ type: mongoose.ObjectId, ref: "PointageConfigLycee" }],
  projet: [{ type: mongoose.Types.ObjectId, ref: "GestionProjetLycee" }],
  tache: [{ type: mongoose.Types.ObjectId, ref: "TacheLycee" }],
  blocs: [{ type: mongoose.Types.ObjectId, ref: "BlocLycee" }],
  examTypes: [{ type: mongoose.Types.ObjectId, ref: "ExamTypeLycee" }],
  formules: [{ type: mongoose.Types.ObjectId, ref: "FormuleLycee" }],
  periodes: [{ type: mongoose.Types.ObjectId, ref: "PeriodLycee" }],
  salles: [{ type: mongoose.Types.ObjectId, ref: "SalleLycee" }],
  sousPeriodes: [{ type: mongoose.Types.ObjectId, ref: "SousPeriodeLycee" }],
  typeSalles: [{ type: mongoose.Types.ObjectId, ref: "TypeSalleLycee" }],
  levels: [{ type: mongoose.Types.ObjectId, ref: "LevelLycee" }],
  parcours: [{ type: mongoose.Types.ObjectId, ref: "ParcourLycee" }],
  sections: [{ type: mongoose.Types.ObjectId, ref: "SectionLycee" }],
  subjects: [{ type: mongoose.Types.ObjectId, ref: "SubjectLycee" }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseLycee" }],
  quizzes: [{ type: mongoose.Types.ObjectId, ref: "QuizLycee" }],
  sharedSubjects: [{ type: mongoose.Types.ObjectId, ref: "SharedSubjectLycee" }],


}));
// College Configuration Schema and Model

const CollegeConfig = ScholarityConfig.discriminator('college', new Schema({
  pointage: [{ type: mongoose.Types.ObjectId, ref: "PointageCollege" }],
  pointageConfig: [{ type: mongoose.ObjectId, ref: "PointageConfigCollege" }],
  blocs: [{ type: mongoose.Types.ObjectId, ref: "BlocCollege" }],
  examTypes: [{ type: mongoose.Types.ObjectId, ref: "ExamTypeCollege" }],
  formules: [{ type: mongoose.Types.ObjectId, ref: "FormuleCollege" }],
  periodes: [{ type: mongoose.Types.ObjectId, ref: "PeriodCollege" }],
  salles: [{ type: mongoose.Types.ObjectId, ref: "SalleCollege" }],
  sousPeriodes: [{ type: mongoose.Types.ObjectId, ref: "SousPeriodeCollege" }],
  typeSalles: [{ type: mongoose.Types.ObjectId, ref: "TypeSalleCollege" }],
  levels: [{ type: mongoose.Types.ObjectId, ref: "LevelCollege" }],
  projet: [{ type: mongoose.Types.ObjectId, ref: "GestionProjetCollege" }],
  tache: [{ type: mongoose.Types.ObjectId, ref: "TacheCollege" }],
  subjects: [{ type: mongoose.Types.ObjectId, ref: "SubjectCollege" }],
  classes: [{ type: mongoose.Types.ObjectId, ref: "ClasseCollege" }],
  quizzes: [{ type: mongoose.Types.ObjectId, ref: "QuizCollege" }],
  sharedSubjects: [{ type: mongoose.Types.ObjectId, ref: "SharedSubjectCollege" }],


}));


const lmsConfig = ScholarityConfig.discriminator('lms', new Schema({



}));


module.exports = {
  ScholarityConfig,
  UniversityScholarityConfig,
  CenterFormationConfig,
  LyceeConfig,
  CollegeConfig,
  lmsConfig
};
