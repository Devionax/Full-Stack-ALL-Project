const mongoose = require("mongoose");

const msg_DB_Schema = new mongoose.Schema(
  {
    client_id: {
      type: String,
      required: true,
    },
    client_msg: {
      type: String,
      required: true,
    },
    client_name: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("whatsapp", msg_DB_Schema);
