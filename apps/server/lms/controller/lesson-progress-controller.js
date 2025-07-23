const lessonLms = require("../model/lesson-lms");
const LessonProgressLMS = require("../model/lesson-progress-lms");

exports.startFileLesson = async (req, res) => {
  const { lessonId } = req.params;
  const userId = req.user._id;

  await LessonProgressLMS.findOneAndUpdate(
    { userId, lessonId },
    {
      $setOnInsert: {
        startedAt: new Date(),
      },
      lastViewedAt: new Date(),
    },
    { upsert: true, new: true }
  );

  res.json({ message: "File lesson started or resumed" });
};

exports.endFileLesson = async (req, res) => {
  const { lessonId } = req.params;
  const userId = req.user._id;

  const lesson = await lessonLms.findById(lessonId);
  if (!lesson) return res.status(404).json({ message: "Lesson not found" });

  const progress = await LessonProgressLMS.findOne({ userId, lessonId });
  if (!progress || !progress.startedAt) {
    return res.status(400).json({ message: "Lesson not started yet" });
  }

  const now = new Date();
  const sessionTime = Math.floor((now - progress.lastViewedAt) / 1000);

  const total = (progress.totalTimeSpent || 0) + sessionTime;
  const passed = total >= lesson.requiredTimeToPass;

  progress.totalTimeSpent = total;
  progress.lastViewedAt = now;
  progress.isCompleted = passed;

  await progress.save();

  res.json({
    message: passed ? "Lesson completed" : "Progress updated",
    isCompleted: passed,
    totalTimeSpent: total,
  });
};
