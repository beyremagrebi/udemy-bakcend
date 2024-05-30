const route = require("express").Router();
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
  likedPost,
} = require("../controllers/postController");
const { upload } = require("../../utils/multer");

//------------------------------------------------------------------------------------------------------------------------------------POST /api/create-post
route.post("/create-post", upload.single("image"), createPost);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/get-all-posts/:entrepriseId
route.get("/get-all-posts/:entrepriseId", getAllPosts);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/post/:postId
route.get("/post/:postId", getPost);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/update-post/:postId
route.patch("/update-post/:postId", updatePost); // postId

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/delete-post/:postId
route.delete("/delete-post/:postId", deletePost); // postId

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/like
route.post("/post/like", likePost);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/like/:id
 route.post("/like/:id", likedPost); // :id = postId

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/unlike
route.post("/post/unlike", unlikePost);

//------------------------------------------------------------------------------------------------------------------------------------POST /api/post/add-comment
route.post("/post/add-comment", addComment);

//------------------------------------------------------------------------------------------------------------------------------------PATCH /api/comment/update-comment
route.patch("/comment/update-comment", updateComment);

//------------------------------------------------------------------------------------------------------------------------------------DELETE /api/comment/delete-comment
route.delete("/comment/delete-comment", deleteComment);

//------------------------------------------------------------------------------------------------------------------------------------GET /api/posts/get-time-line-posts/:userId/:entrepriseId
route.get("/posts/get-time-line-posts/:userId/:entrepriseId", getTimelinePosts);

module.exports = route;
