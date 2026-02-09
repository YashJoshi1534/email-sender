import mongoose from "mongoose";

const internEmailSchema = new mongoose.Schema(
  {
    subject: String,
    total: Number,
    sent: Number,
    failed: Number,
    failedUsers: [
      {
        email: String,
        reason: String
      }
    ]
  },
  { timestamps: true }
);

export default mongoose.model("internEmail", internEmailSchema);
