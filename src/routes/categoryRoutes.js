const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController")
const authMiddleware = require("../middlewares/auth");





router.post("/",authMiddleware,categoryController.addCategory)
router.get("/",authMiddleware,categoryController.getCategories)
router.delete("/:id",authMiddleware,categoryController.deleteCategory)
router.patch("/:id",authMiddleware,categoryController.UpdatenameCategory)






module.exports = router