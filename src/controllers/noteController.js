const {NoteData} = require("../models/Note")
const {CategoryData} = require("../models/Category")





const addNote = async (req,res) => {
    try{
        const {title,content,categoryName} = req.body
        if(!title || !content || !categoryName){
            return res.status(400).json({message: "all fields are required"})
        }
        const findNote = await NoteData.findOne({title})
        if(findNote){
            return res.status(400).json({message: "this Note already exists"})
        }

        const userCategory = await CategoryData.findOne({ ownerUsername: req.user.username , name: categoryName})
        if (!userCategory) {
        return res.status(404).json({ message: "No category found for this user with this name" })
        }
        const newNote = await new NoteData({
            title,
            content,
            ownerUsername: req.user.username,
            categoryName: userCategory.name
        })

        await newNote.save()
        res.status(201).json({ message: "Note Added successfully", newNote })
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  } 
}




const getNotes = async (req,res) => {
    try{
        const ownerUsername = req.user.username
        const findByuser = await NoteData.find({ownerUsername})
        if(findByuser.length === 0){
            return res.status(404).json({ message: "No Notes found" })
        }
        return res.status(200).json({Notes: findByuser})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}




const getNoteById = async (req,res) => {
    try{
        const {id} = req.params
        const findByid = await NoteData.findById(id)
        if(!findByid){
            return res.status(404).json({ message: "No Notes found" })
        }
        return res.status(200).json({Note: findByid})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}




const UpdateAllNotesById = async (req,res) => {
    try{
        const {title,content,categoryName} = req.body
        if(!title || !content || !categoryName){
            return res.status(400).json({message: "Title and content required"})
        }

        const userCategory = await CategoryData.findOne({ ownerUsername: req.user.username , name: categoryName})
        if (!userCategory) {
        return res.status(404).json({ message: "No category found for this user with this name" })
        }

        const {id} = req.params
        const updates = req.body
        const findNote = await NoteData.findOneAndUpdate({ _id: id, ownerUsername: req.user.username },updates,{new: true})
        if(!findNote){
            return res.status(404).json({message: "this Note not found"})
        }

        
        await findNote.save()
        res.status(200).json({ message: "Note Updated successfully", findNote }) 
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}





const UpdateNoteById = async (req,res) => {
    try{
        const {title,content,categoryName} = req.body
        if (!title && !content && !categoryName) {
        return res.status(400).json({ message: "At least one field is required" })
        }

        if (categoryName) {
            const userCategory = await CategoryData.findOne({ ownerUsername: req.user.username , name: categoryName})
            if (!userCategory) {
                return res.status(404).json({ message: "No category found for this user with this name" })
            }
        }

        const {id} = req.params
        const updates = req.body
        const findNote = await NoteData.findOneAndUpdate({ _id: id, ownerUsername: req.user.username },updates,{new: true})
        if(!findNote){
            return res.status(404).json({message: "this Note not found"})
        }

        await findNote.save()
        res.status(200).json({ message: "Note Updated successfully", findNote }) 
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }    
}




const deleteNote = async (req,res) => {
    try{
        const {id} = req.params
        
        const deleteByid = await NoteData.findByIdAndDelete(id, {ownerUsername: req.user.username})
        if(!deleteByid){
            return res.status(404).json({ message: "No Notes found" })
        }
        res.status(200).json({message: "Note Deleted Successfully"})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}







module.exports = {addNote,getNotes,getNoteById,UpdateAllNotesById,UpdateNoteById,deleteNote}
