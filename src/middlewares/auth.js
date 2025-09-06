const {SessionData} = require("../models/Session")

const authMiddleware = async (req, res, next) => {
  try{
    const token = req.headers["token"]

    if (!token) {
      return res.status(401).json({ message: "No token provided" })
    }

    const session = await SessionData.findOne({ token })
    if (!session) {
      return res.status(401).json({ message: "Invalid token" })
    }

    if (session.expiresAt && session.expiresAt < Date.now()) {
        return res.status(401).json({ message: "Token expired" })
      }

    req.user = { username: session.username, role: session.role }
    next()
  } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" })
  }
}

module.exports = authMiddleware
