const lessonLms = require("../model/lesson-lms");
const LessonProgressLMS = require("../model/lesson-progress-lms");

exports.startFileReading = async (req, res) => {
  const { lessonId, filename } = req.params;
  const userId = req.user._id;

  const progress = await LessonProgressLMS.findOneAndUpdate(
    { userId, lessonId },
    {
      $setOnInsert: { startedAt: new Date() },
      lastViewedAt: new Date()
    },
    { upsert: true, new: true }
  );

  if (!progress.fileProgress.some(fp => fp.filename === filename)) {
    progress.fileProgress.push({ filename });
    await progress.save();
  }

  res.json({ message: "Started reading file" });
};


exports.endFileReading = async (req, res) => {
  const { lessonId, filename } = req.params;
  const userId = req.user._id;

  const lesson = await lessonLms.findById(lessonId);
  if (!lesson) return res.status(404).json({ message: "Lesson not found" });

  const fileConfig = lesson.files.find(f => f.filename === filename);
  if (!fileConfig) return res.status(400).json({ message: "File not part of lesson" });

  const progress = await LessonProgressLMS.findOne({ userId, lessonId });
  if (!progress) return res.status(400).json({ message: "Lesson not started" });

  const now = new Date();
  const lastViewed = progress.lastViewedAt || new Date();
  const sessionTime = Math.floor((now - lastViewed) / 1000);

  let fileProgress = progress.fileProgress.find(fp => fp.filename === filename);
  if (!fileProgress) {
    fileProgress = { filename, totalTimeSpent: 0, isCompleted: false };
    progress.fileProgress.push(fileProgress);
  }

  fileProgress.totalTimeSpent += sessionTime;
  fileProgress.isCompleted = fileProgress.totalTimeSpent >= fileConfig.requiredTimeToPass;

  progress.lastViewedAt = now;

  // Check if all files are completed
  const allFilesPassed = lesson.files.every(file => {
    const prog = progress.fileProgress.find(fp => fp.filename === file.filename);
    return prog && prog.isCompleted;
  });

  progress.isCompleted = allFilesPassed;
  await progress.save();

  res.json({
    message: fileProgress.isCompleted ? "File completed" : "File reading updated",
    fileCompleted: fileProgress.isCompleted,
    lessonCompleted: allFilesPassed
  });
};
