import mongoose from "mongoose";

const emailCounterSchema = new mongoose.Schema(
  {
    total: Number,
    sent: Number,
    failed: Number,
    lastRunAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("EmailCounter", emailCounterSchema);
