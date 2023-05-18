const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const swaggerUi = require("swagger-ui-express");
const ErrorHandler = require("./middlewares/error");
const path = require("path");
require("dotenv").config();
const entrepriseRoutes = require("./routes/enterpriseRoutes.js");
const authRoutes = require("./routes/authRoutes.js");
const swaggerDocument = require("./swagger-aziz.json");
const userRoutes = require("./routes/userRoutes");

const salleRoute = require("./routes/salleRoute");
const departementRoute = require("./routes/derparmentRoutes");
const responsableRoute = require("./routes/responsableRoutes");
const postRoutes = require("./routes/postRoutes");

const classeRoutes = require("./routes/classeRoutes.js");
const matiereRoutes = require("./routes/matiereRoutes.js");
const socketIO = require("socket.io");
const configureSocket = require("./utils/socket");

const app = express();

// --------------------------------------------------- check the validty of the json format of the body requests
app.use((req, res, next) => {
  bodyParser.json()(req, res, (error) => {
    if (error) {
      console.log(error["message"]);
      return res.status(400).json({ message: error["message"] });
    }
    next();
  });
});
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, PATCH, DELETE"
  );
  next();
});

app.use("/", express.static(path.join(__dirname, "./uploads")));

app.use("/api", entrepriseRoutes); //----------------------------------------------------------------- POST => /api/add-entreprise-admin
app.use("/api", authRoutes); //----------------------------------------------------------------------- POST => /api/login
app.use("/api", userRoutes);
//-----------------TEST AZIZ--------------------------------------------

app.use("/api", salleRoute);
app.use("/api", departementRoute);
app.use("/api", responsableRoute);

app.use("/api", postRoutes);

app.use("/api", classeRoutes);
app.use("/api", matiereRoutes);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

const PORT = process.env.PORT;
mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(() => {
    console.log("connection with database success...");
    const server = app.listen(PORT, () =>
      console.log(`the application is running at port ${PORT}`)
    );
    const io = socketIO(server);
    io.on("connection", (socket) => {
      console.log("socket is connected");
      socket.on("disconnect", () => {
        console.log("Socket disconnected");
      });
    });
  })
  .catch((error) => {
    console.log(error["message"]);
  });

// for handling Error
app.use(ErrorHandler);
