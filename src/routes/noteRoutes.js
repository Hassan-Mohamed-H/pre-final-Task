const express = require("express");
const router = express.Router();
const noteController = require("../controllers/noteController")
const authMiddleware = require("../middlewares/auth");






router.post("/",authMiddleware,noteController.addNote)
router.get("/",authMiddleware,noteController.getNotes)
router.get("/:id",authMiddleware,noteController.getNoteById)
router.put("/:id",authMiddleware,noteController.UpdateAllNotesById)
router.patch("/:id",authMiddleware,noteController.UpdateNoteById)
router.delete("/:id",authMiddleware,noteController.deleteNote)






module.exports = router