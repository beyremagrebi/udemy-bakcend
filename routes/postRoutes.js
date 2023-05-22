const {
  createPost,
  getAllPosts,
  addComment,
  deleteComment,
  deletePost,
  getPost,
  getTimelinePosts,
  likePost,
  unlikePost,
  updateComment,
  updatePost,
} = require("../controllers/postController");

const route = require("express").Router();

route.post("/create-post", createPost);
route.get("/get-all-posts/:entrepriseId", getAllPosts); // entrepriseId
route.get("/post/:postId", getPost); // postId
route.patch("/update-post/:postId", updatePost); // postId
route.delete("/delete-post/:postId", deletePost); // postId
route.post("/post/like", likePost);
route.post("/post/unlike", unlikePost);
route.post("/post/add-comment", addComment);
route.patch("/comment/update-comment", updateComment);
route.delete("/comment/delete-comment", deleteComment);
route.get("/posts/get-time-line-posts/:userId/:entrepriseId", getTimelinePosts);
module.exports = route;
