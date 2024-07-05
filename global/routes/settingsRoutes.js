const rm = new (require("../../utils/RouteManager"))(false)
const controller = require("../controllers/settingsController")
const fs = require("node:fs")

rm.get("/app-settings", controller.getAppSettings)
rm.get("/api/logs", (req, res) => {
  fs.readFile("requests.log", "utf8", (err, data) => {
    if (err) {
      return res.status(500).json({ message: "Error reading log file" });
    }

    const logs = data.split("\n").filter(Boolean);
    const logSummary = logs.reduce((acc, log) => {
      const [method, url] = log.split(" ");
      const key = `${method} ${url}`;
      if (acc[key]) {
        acc[key]++;
      } else {
        acc[key] = 1;
      }
      return acc;
    }, {});

    res.status(200).json(logSummary);
  });
});

module.exports = rm
