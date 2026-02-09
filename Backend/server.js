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

app.use("/api/mail", mailRoutes);

app.listen(5000, () => {
  console.log("Backend running on http://localhost:5000");
});
