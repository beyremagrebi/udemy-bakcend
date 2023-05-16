const { createPost } = require("../controllers/postController");

const route = require("express").Router();

route.post("/create-post", createPost);

module.exports = route;
