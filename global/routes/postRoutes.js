const rm = new (require("../../utils/RouteManager"))()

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
} = require("../controllers/postController")
const { upload } = require("../../middlewares/multer")

// POST /api/create-post
rm.post("/create-post", upload.single("image"), createPost)

// GET /api/get-all-posts/:entrepriseId
rm.get("/get-all-posts/:entrepriseId", getAllPosts)

// GET /api/post/:postId
rm.get("/post/:postId", getPost)

// PATCH /api/update-post/:postId
rm.patch("/update-post/:postId", updatePost)

// DELETE /api/delete-post/:postId
rm.delete("/delete-post/:postId", deletePost)

// POST /api/post/like
rm.post("/post/like", likePost)

// POST /api/like/:id
rm.post("/like/:id", likedPost)

// POST /api/post/unlike
rm.post("/post/unlike", unlikePost)

// POST /api/post/add-comment
rm.post("/post/add-comment", addComment)

// PATCH /api/comment/update-comment
rm.patch("/comment/update-comment", updateComment)

// DELETE /api/comment/delete-comment
rm.delete("/comment/delete-comment", deleteComment)

// GET /api/posts/get-time-line-posts/:userId/:entrepriseId
rm.get("/posts/get-time-line-posts/:userId/:entrepriseId", getTimelinePosts)

module.exports = rm
