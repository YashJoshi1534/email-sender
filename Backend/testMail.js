import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "joshi1532001@gmail.com",
    pass: "jlkrsmkmsinxmazf"
  }
});

transporter.sendMail({
  from: "joshi1532001@gmail.com",
  to: "joshi1532001@gmail.com",
  subject: "SMTP Test",
  text: "If you receive this, Gmail auth works"
})
.then(() => console.log("MAIL SENT SUCCESSFULLY"))
.catch(err => console.error("MAIL ERROR:", err));
