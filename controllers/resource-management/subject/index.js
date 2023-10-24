const {addSubject,addSubjects} = require('./addSubject')
const {deleteSubjectById} = require('./deleteSubject')
const {getFacilitySubjects,getSubjectById,getUsersSubjects} = require('./getSubject')
const {addinstructorsToSubject,updateSubject} = require('./updateSubject')

module.exports = {
    addSubject,
    addSubjects,
    deleteSubjectById,
    getFacilitySubjects,
    getSubjectById,
    addinstructorsToSubject,
    updateSubject,
    getUsersSubjects
}