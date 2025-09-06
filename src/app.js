const express = require("express");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const noteRoutes = require("./routes/noteRoutes");
const profileRoutes = require("./routes/profileRoutes");
const app = express();
app.use(express.json());


 



app.use("/auth", authRoutes);
app.use("/categories", categoryRoutes);
app.use("/notes", noteRoutes);
app.use("/profile", profileRoutes);
























module.exports = app;
