import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import mailRoutes from "./routes/mail.routes.js";

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json());

// 7. Keep-Alive Endpoint
app.get("/ping", (req, res) => {
  res.status(200).send("Server is awake");
});

app.get("/", (req, res) => {
  res.status(200).send("Email Sender Backend is Running");
});


app.use("/api/mail", mailRoutes);

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
