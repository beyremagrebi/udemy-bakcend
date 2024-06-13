const express = require("express");
const router = express.Router();
const verifyToken = require("../../middlewares/guardAuth.js");
const { upload } = require("../../utils/multer.js");
const { createLesson,getAllLessons,getOneLesson,updateLesson,deleteLesson ,deleteFilesOfLesson,lockUnlockLesson} = require("../controllers/lessonController.js");
const formidable = require("formidable");


// Defining the routes for adding a new lesson
router.post("/create-lesson", verifyToken,upload.array("support"), createLesson);
router.post('/upload-file', (req, res) => {
  const form = new formidable.IncomingForm({
    maxFileSize: 1024 * 1024 * 1024 * 5, // 5GB (adjust as needed)
    maxFieldsSize: 1024 * 1024 * 1024 * 5, // 5GB (adjust as needed)
  });

  form.on('fileBegin', (name, file) => {
    file.path = __dirname + '/uploads/' + file.name;
  });

  form.on('progress', (bytesReceived, bytesExpected) => {
    const progress = (bytesReceived / bytesExpected) * 100;
    console.log('Progress:', progress.toFixed(2) + '%');
  });

  form.on('file', (name, file) => {
    res.json({ message: 'File uploaded successfully', filePath: file.path });
  });

  form.on('error', (err) => {
    res.status(500).json({ message: 'File upload failed', error: err });
  });

  form.parse(req);
});


// Defining the routes for getting all lessons
 router.get('/get-all-lessons', verifyToken, getAllLessons);
 // Defining the routes for getting lesson by id
 router.get('/get-lesson/:id',verifyToken,getOneLesson);
 // Defining the routes for updating lesson by id
 router.patch('/update-lesson/:id',verifyToken,upload.array("support"),updateLesson);
 //lock-unlock
 router.patch('/lock-unlock-lesson/:id',verifyToken,lockUnlockLesson);
// Defining the routes for deleting lesson by id
router.delete('/delete-lesson/:id',verifyToken,deleteLesson);
// Defining the routes 
router.delete('/delete-files-from-lesson/:id',verifyToken,deleteFilesOfLesson)




module.exports = router;