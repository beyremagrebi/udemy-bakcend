const express = require("express");
require("dotenv").config();
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const swaggerJsdoc = require("swagger-jsdoc");
const swaggerUi = require("swagger-ui-express");
const app = express();






const entrepriseRoutes = require('./routes/entrepriseRoutes.js');
const authRoutes = require('./routes/authRoutes.js');

app.use(bodyParser.json());


app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "Origin, X-Requested-With, Content-Type, Accept, Authorization"
  );
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
  next();
});

// app.get("/get-entreprises", async (req, res, next) => {
//   console.log("GET request get-entreprises list");

//   try {
//     const entreprises = await Entreprise.find();
//     res.status(200).json(entreprises);
//   } catch (error) {
//     res.status(500).json({
//       message: error.message,
//     });
//   }
// });


app.use("/api", entrepriseRoutes); //----------------------------------------------------------------- POST => /api/add-entreprise-admin
app.use('/api', authRoutes); //----------------------------------------------------------------------- POST => /api/login



//---------------------------------------------------------------------------------------------------------swagger
const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "square",
      version: "1.0.0",
      description: "square erp project backend endpoint api",
    },
    servers: [
      {
        url: "http://127.0.0.1:4000"
      }
    ]
  },
  apis: ["./routes/*.js"],
};
const specs = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));



const PORT = process.env.PORT;
mongoose
  .connect(process.env.DATA_BASE_URL)
  .then(() => {
    console.log("connection with database success...");
    app.listen(PORT, () =>
      console.log(`the application is running at port ${PORT}`)
    );
  })
  .catch((error) => {
    console.log("error");
  });
