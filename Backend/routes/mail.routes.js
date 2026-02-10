import express from "express";
import multer from "multer";
import { sendEmails } from "../services/mail.service.js";

const router = express.Router();

import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import dotenv from "dotenv";

dotenv.config();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: async (req, file) => {
    let resourceType = "auto";
    if (file.mimetype === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || file.mimetype === "text/csv" || file.mimetype === "application/pdf") {
      resourceType = "raw";
    }

    return {
      folder: "email-sender-uploads",
      resource_type: resourceType,
      public_id: file.originalname.split(".")[0] + "-" + Date.now(),
    };
  },
});

const upload = multer({ storage });

router.post(
  "/send",
  upload.fields([
    { name: "resume", maxCount: 1 },
    { name: "coverLetter", maxCount: 1 },
    { name: "emailList", maxCount: 1 } // XLSX
  ]),
  sendEmails
);

export default router;
