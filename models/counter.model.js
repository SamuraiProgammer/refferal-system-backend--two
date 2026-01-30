const mongoose = require("mongoose");
const istTimestampsPlugin = require("../utils/plugins/istTimestamps");
const { Schema } = mongoose;

const ALLOWED_TYPES = [
  "appointment_serial",
  "invoice_serial",
  "client_serial",
  "therapist_serial",
];

const CounterSchema = new Schema(
  {
    type: {
      type: String,
      required: true,
      unique: true,
      enum: ALLOWED_TYPES,
    },
    seq: { type: Number, default: 0 },
  }
);

CounterSchema.plugin(istTimestampsPlugin);

module.exports = mongoose.model("Counter", CounterSchema);
