const {CategoryData} = require("../models/Category")
const {NoteData} = require("../models/Note")





const addCategory = async (req,res) => {
    try{
        const {name} = req.body
        if(!name){
            return res.status(400).json({message: "Category name is required"})
        }
        ت
        const getCategory = await CategoryData.findOne({name})
        if(getCategory){
            return res.status(400).json({message: "Category already exists"})
        }

        const newCategory = await new CategoryData({
            name,
            ownerUsername: req.user.username
        })
        await newCategory.save();
        res.status(201).json({ message: "Category Added successfully", category: newCategory })
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}




const getCategories = async (req,res) => {
    try{
        const ownerUsername = req.user.username
        const findbyuser = await CategoryData.find({ownerUsername})
        if (findbyuser.length === 0) {
        return res.status(200).json({ message: "No categories found" })
        }
        return res.status(200).json({Categories: findbyuser})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
} 




const deleteCategory = async (req,res) => {
    try{
        const {id} = req.params
        if(!id){
            return res.status(400).json({message: "ID is required"})
        }
        const category = await CategoryData.findById({id, ownerUsername: req.user.username})
        if(!category){
        return res.status(404).json({ message: "Category not found" }); 
        }

        const notesUsingCategory = await NoteData.find({categoryName: category.name, ownerUsername: req.user.username})
        if(notesUsingCategory.length > 0){
        return res.status(400).json({ message: "Category in use by notes" })
        }

        await CategoryData.deleteOne({id})
        return res.status(200).json({message: "Category Deleted Successfully"})
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Internal Server Error" })
  }
}





const UpdatenameCategory = async (req,res) => {
    try{
        const {new_name} = req.body
        if(!new_name){
            return res.status(400).json({message: "Category name is required"})
        }
        const {id} = req.params
        
        const UpdateByid = await CategoryData.findByIdAndUpdate(id, {name: new_name})
        if(!UpdateByid){
            return res.status(404).json({ message: "No categories found" })
        }
        const changeatNotes = await NoteData.updateMany(
            { categoryName: UpdateByid.name }, 
            { $set: { categoryName: new_name } }
        )

        res.status(200).json({message: "Category Updated Successfully"})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}




module.exports = {addCategory,getCategories,deleteCategory,UpdatenameCategory}