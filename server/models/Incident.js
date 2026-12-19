import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    severity: { type: String, enum: ["critical", "high", "medium", "low"], required: true },
    status: { type: String, enum: ["open", "investigating", "resolved"], default: "open" },
    service: { type: String, required: true, trim: true },
    openedAt: { type: Date, default: Date.now },
    description: { type: String, default: "" },
  },
  { timestamps: true },
);

export default mongoose.models.Incident ?? mongoose.model("Incident", incidentSchema);
