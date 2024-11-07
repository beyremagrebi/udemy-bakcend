const Meet = require("../models/Meet");
const Notification = require("../models/Notification");
const User = require("../models/User");

exports.createMeet = async (req, res) => {
  try {
    const { name, instructorId, classes } = req.body;
    const existingMeetName = await Meet.findOne({ name: { $regex: new RegExp('^' + name.toLowerCase() + '$', 'i') } });
    if (existingMeetName) {
      return res.status(400).json({ error: "Meet name already exists" });
    }
    const meet = new Meet({ name: name.toLowerCase(), instructorId, classes: classes || [] });
    await meet.save();
    res.status(201).json(meet);
  } catch (error) {
    res.status(400).json({ error: error.message });
    console.log(error);
  }
}

exports.createMeetWithUsers = async (req, res) => {
  try {
    const { name, users } = req.body;
    const existingMeetName = await Meet.findOne({ name: { $regex: new RegExp('^' + name.toLowerCase() + '$', 'i') } });
    if (existingMeetName) {
      return res.status(400).json({ error: "Le nom de la réunion existe déjà" });
    }
    for (const user of users) {
      const existingUser = await User.findById(user);
      if (!existingUser) {
        return res.status(404).json({ error: "User not found" });
      }
    }
    const meet = new Meet({ name: name.toLowerCase(), users });
    await meet.save();
    const notificationsToCreated = [];

    for (const user of meet.users) {
      const newNotif = new Notification({
        userId: user,
        fromUser: req.user._id,
        title: req.user.firstName + req.user.lastName,
        body: `a envoyé une conférence.`,
        screen: `/video/${name}`,
        image: req.user.imageUrl,
        type: "meet",
      })
      notificationsToCreated.push(newNotif)
    }
    await Notification.insertMany(notificationsToCreated);
    res.status(201).json({ message: "Meet created with users successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal Server Error" });
  }
}
exports.getMeetById = async (req, res) => {
  try {
    const meet = await Meet.findById(req.params.id);
    if (!meet) {
      return res.status(404).json({ error: "Meet not found" });
    }
    res.status(200).json(meet);
  } catch (error) {
    res.status(400).json({ error: error.message });
    console.log(error);
  }
}

exports.getMeetByName = async (req, res) => {
  try {
    const { name } = req.body;
    const meet = await Meet.findOne({ name: { $regex: new RegExp('^' + name.toLowerCase() + '$', 'i') } });
    if (!meet) {
      return res.status(404).json({ error: "Meet not found" });
    }
    res.status(200).json(meet);
  } catch (error) {
    res.status(400).json({ error: error.message });
    console.log(error);
  }
}

exports.deleteMeet = async (req, res) => {
  const user = req.user
  try {

    const meet = await Meet.findById(req.params.id);
    if (!meet) {
      return res.status(404).json({ error: "Meet not found" });
    }
    if (user.role === "student") {
      return res.status(200).json(meet);
    }
    await meet.deleteOne();
    res.status(200).json(meet);
  } catch (error) {
    res.status(400).json({ error: error.message });
    console.log(error);
  }
}

exports.getUsersByUserRole = async (req, res) => {
  const user = req.user;
  const facility = req.query.facility;

  if (!facility) {
    return res.status(400).json({ message: 'facility is required' });
  }

  try {
    const query = { facility };
    if (user.role === "company-admin") {
      query.$or = [{ role: "utilisateur" }, { role: "instructor" }];
    } else if (user.role === "utilisateur") {
      query.$or = [{ role: "instructor" }, { role: "utilisateur", _id: { $ne: user._id } }, { role: "student" }];
    } else if (user.role === "instructor") {
      query.role = "student";
    }

    const users = await User.find(query);
    res.status(200).json(users);
  } catch (error) {
    console.log(error);
    res.status(400).json({ error: error.message });
  }
}
