const moment = require("moment");

const istTimestampsPlugin = (schema) => {
  // Add numeric Unix timestamp fields
  schema.add({
    created_at_ist_unix: { type: Number },
    updated_at_ist_unix: { type: Number },
  });

  const getISTUnix = () => moment().utcOffset(330).unix(); // seconds

  // On save — set both created & updated if not present
  schema.pre("save", function (next) {
    const now = getISTUnix();
    if (!this.created_at_ist_unix) {
      this.created_at_ist_unix = now;
    }
    this.updated_at_ist_unix = now;
    next();
  });

  // On update operations — only update `updated_at_ist_unix`
  const updateOps = ["updateOne", "updateMany", "findOneAndUpdate", "update"];

  updateOps.forEach((op) => {
    schema.pre(op, function (next) {
      this.set({ updated_at_ist_unix: getISTUnix() });
      next();
    });
  });
};

module.exports = istTimestampsPlugin;