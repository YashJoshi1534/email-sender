import mongoose from "mongoose";

const emailLogSchema = new mongoose.Schema(
  {
    email: String,
    status: String, // SENT | FAILED
    reason: String,
    subject: String,
    metadata: Object
  },
  { timestamps: true }
);

export default mongoose.model("EmailLog", emailLogSchema);
