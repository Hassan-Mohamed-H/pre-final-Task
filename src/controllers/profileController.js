const {UsersData} = require('../models/User');
const bcrypt = require('bcrypt');



const getprofile = async (req,res) => {
    try{
        const username = req.user.username
        const finduser = await UsersData.findOne({username})
        if (!finduser) {
            return res.status(404).json({ message: "this user Not found" })
        }
        const { password,passwordResetToken,passwordResetTokenExpiry,passwordResetRequestedAt, otp, otpExpiry,__v, ...user } = finduser.toObject()

        return res.status(200).json({user: user})
    } catch (error) {
        console.error(error)
        return res.status(500).json({ message: "Internal Server Error" })
  }
} 





const changepassword = async (req,res) => {
    try{
        const {oldPassword,newPassword,confirmPassword} = req.body
        if(!oldPassword || !newPassword || !confirmPassword){
            return res.status(400).json({message: "All fields are required"})
        }
        username = req.user.username
        const getuser = await UsersData.findOne({username})
        if (!getuser) {
            return res.status(404).json({ message: "this user Not found" });
        }
        const match = await bcrypt.compare(oldPassword, getuser.password)
        if(!match){
            return res.status(400).json({message: "Old password is incorrect"})
        }
        if(newPassword !== confirmPassword){
            return res.status(400).json({message: "Passwords do not match"})
        }

        const hashPassword = await bcrypt.hash(newPassword,10)
        getuser.password = hashPassword
        await getuser.save()
        return res.status(200).json({message: "password Updated Successfully"})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}




const changeName = async (req,res) => {
    try{
        const {firstName,lastName} = req.body
        if(!firstName && !lastName){
            return res.status(400).json({message: "FirstName or LastName is required"})
        }
        const username = req.user.username
        const update = req.body
        const UpdateUser = await UsersData.updateOne({username},{ $set: update })
        if(!UpdateUser){
            return res.status(404).json({ message: "User Not found" })
        }
        return res.status(200).json({message: `Updated Successfully`})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}




const otpCase = async (req, res) => {
    try{
        const { enableOtp } = req.body
        if (enableOtp === undefined) {
        return res.status(400).json({ message: 'Enable OTP is required' });
        }

        if (typeof enableOtp !== 'boolean') {
        return res.status(400).json({ message: 'ُEnable OTP must be a boolean'})
        }

        const username = req.user.username
        const user = await UsersData.findOneAndUpdate(
        { username },           
        { $set: { enableOtp } }, 
        { new: true }            
        );

        if (!user) {
        return res.status(404).json({ message: 'User not found' });
        }
        
        const { password,passwordResetToken,passwordResetTokenExpiry,passwordResetRequestedAt, otp, otpExpiry,__v, ...showuser } = user.toObject()
        res.status(200).json({ message: `OTP ${enableOtp ? 'enabled' : 'disabled'} for user`, showuser })
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }

}






module.exports = {getprofile,changepassword,changeName,otpCase}