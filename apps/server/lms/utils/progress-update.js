const lessonLms = require("../model/lesson-lms");
const LessonProgressLMS = require("../model/lesson-progress-lms");

exports.updateProgressAndUnlockSession = async (req, quizId) => {
    try {
        const lesson = await lessonLms.findOne({ quizIds: quizId });
        if (lesson) {
            const progress = await LessonProgressLMS.findOneAndUpdate(
                { userId: req.user._id, lessonId: lesson._id },
                { $addToSet: { completedQuizzes: quizId } },
                { upsert: true, new: true }
            );

            const allPassed = lesson.quizIds.every(id =>
                progress.completedQuizzes.map(q => q.toString()).includes(id.toString())
            );

            if (allPassed) {
                progress.isCompleted = true;
                await progress.save();
            }
        }
    }
    catch (err) {
        console.log(err)
    }
}



exports.isLessonPassed =async (lesson, userId)=> {
  const progress = await LessonProgressLMS.findOne({ userId, lessonId: lesson._id });
  if (!progress) return false;

  if (lesson.type === "quiz") {
    console.log("hello");
    const passedQuizzes = new Set((progress.completedQuizzes || []).map(q => q.toString()));
    return lesson.quizzes.every(qid => passedQuizzes.has(qid.toString()));
  }

  if (lesson.type === "file") {
    return progress.isCompleted === true;
  }

  return false;
}