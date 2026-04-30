const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
    _id: { type: String, required: true }, // key_name is the primary key
    value: { type: String, default: null },
}, {
    _id: false,
    timestamps: false,
});

module.exports = mongoose.model('Setting', settingSchema);
