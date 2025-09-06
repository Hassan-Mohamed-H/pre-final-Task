
const bcrypt = require('bcrypt');
const crypto = require("crypto");
const {UsersData} = require('../models/User');
const {SessionData} = require("../models/Session")




const register = async(req, res) => {
    try {
        let {firstName, lastName, username, email, password, role, phoneNumber, address} = req.body;
        if (!firstName || !lastName || !username || !email || !password){
            return res.status(400).json({message: "All fields are required"})
        }
        if (!role) {
            role = "user"
        }
        const checkUser = await UsersData.findOne({username});
        if (checkUser) {
            return res.status(400).json({message: "Username  already exists"})
        }
        if (password.length < 8) {
            return res.status(400).json({message: "Password must be at least 8 characters"})
        }
        const hashPassword = await bcrypt.hash(password, 10);
        const addUser = await new UsersData({
            firstName,
            lastName,
            username,
            email,
            password : hashPassword,
            role,
            phoneNumber,
            address
        })
        await addUser.save();
        const token = crypto.randomBytes(32).toString("hex");
        const addsession = new SessionData({
            username : username,
            token:token,
            role : role
        })
        await addsession.save();
            return res.status(201).json({message: "Register done"})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }    
}






const loginStart = async(req,res) => {
    try{
        const {username , password} = req.body;
        if (!username || !password){
            return res.status(400).json({message: "Username and Password required"})
        }
        const getUser = await UsersData.findOne({username});
        if (!getUser){
            return res.status(404).json({message: "User not found"})
        }
        const match = await bcrypt.compare(password, getUser.password);
        if (!match) {
            return res.status(401).json({message: "Invalid Password"})
        }
        const insession = await SessionData.findOne({username})
        if(insession){
            return res.status(400).json({message: "User already logged in"})
        }

        if (!getUser.enableOtp) {
            const token = crypto.randomBytes(32).toString("hex");
            const addsession = new SessionData({
            username: getUser.username,
            token: token,
            role: getUser.role,
            });
            await addsession.save();

            return res.status(200).json({ message: "Login Successful", addsession });
        }

        const otp = Math.floor(100000 + Math.random() * 900000)
        getUser.otp = otp
        getUser.otpExpiry = new Date(Date.now() + 5 * 60 * 1000)
        await getUser.save()
        return res.status(200).json({message: `verify otp : ${otp}`})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}





const loginverify = async(req,res) => {
    try{
        const {otp} = req.body
        if(!otp){
            return res.status(400).json({message: "OTP code is required"})
        }
        const getotpUser = await UsersData.findOne({otp});
        if (!getotpUser){
            return res.status(401).json({message: "Invalid or expired OTP"})
        }
        const token = crypto.randomBytes(32).toString("hex");
        const addsession = new SessionData({
            username : getotpUser.username,
            token:token,
            role : getotpUser.role
        })
        await addsession.save();
        getotpUser.otp = null
        getotpUser.otpExpiry = null
    
        await getotpUser.save()
        // const userObj = user.toObject();
        // delete userObj.password;
        return res.status(200).json({message: "Login Successful",addsession})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}





const forgot_password = async (req, res) => {
    try{
        const {email} = req.body
        if(!email){
            return res.status(400).json({message: "The Email is required"})
        }
        const getuser = await UsersData.findOne({email})
        if(!getuser){
            return res.status(404).json({message: "User not found"})
        }
        const now = Date.now();

        const MIN_WAIT = 5 * 60 * 1000

        if (getuser.passwordResetRequestedAt && (now - getuser.passwordResetRequestedAt < MIN_WAIT)) {
             return res.status(400).json({message: "Please wait a few minutes before requesting a new token."})
        }
        
        const token = crypto.randomBytes(32).toString("hex")
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex')
        getuser.passwordResetToken = hashedToken
        getuser.passwordResetTokenExpiry = now + 60 * 60 * 1000
        getuser.passwordResetRequestedAt = now
        await getuser.save()

        
        return res.status(200).json({ message: "Password reset token generated",resetToken: token })    
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  } 
}




const reset_password = async (req,res) => {
    try{
        const token = req.query.passwordResetToken
        if(!token){
            return res.status(400).json({message: "Password reset token required"})
        }
        const {newPassword,confirmPassword} = req.body
        if(!newPassword || !confirmPassword){
            return res.status(400).json({message: "all fields are required"})
        }
        if(newPassword !== confirmPassword){
            return res.status(400).json({message: "Passwords don't match"})
        }
        if(newPassword.length < 8){
            return res.status(400).json({message: "Password must be at least 8 characters"})
        }
        
        const hashedToken = crypto.createHash('sha256').update(token).digest('hex')

        const user = await UsersData.findOne({
            passwordResetToken:hashedToken,
            passwordResetTokenExpiry:{$gt:Date.now()}
        })
        if(!user){
            return res.status(401).json({ message: "Invalid token or token expired" })
        }
        
        user.password = await bcrypt.hash(newPassword, 10);

        user.passwordResetToken = null
        user.passwordResetTokenExpiry = null
        user.passwordResetRequestedAt = null

        await user.save();
        return res.status(200).json({message: "Password Updated Successfully!"})
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
  }
}




const logout = async (req, res) => {
  try {
        const token = req.headers["token"]

        if (!token) {
        return res.status(401).json({ message: "Not authenticated" })
        }

        const session = await SessionData.findOne({ token })
        if (!session) {
        return res.status(404).json({ message: "Can't logout" })
        }

        await SessionData.deleteOne({ token })

        return res.status(200).json({ message: "Logged out successfully" })

  } catch (err) {
        console.error(err)
        return res.status(500).json({ message: "Internal Server Error" })
  }
}




module.exports = {register,loginStart,loginverify,forgot_password,reset_password,logout}
