import express from "express";
import multer from "multer";
import { sendEmails } from "../services/mail.service.js";

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "resume") cb(null, "uploads/resumes");
    if (file.fieldname === "coverLetter") cb(null, "uploads/coverletters");
    if (file.fieldname === "emailList") cb(null, "uploads/lists");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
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
