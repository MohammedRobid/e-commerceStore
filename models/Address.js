const mongoose = require('mongoose');

const AddressSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    city: {
        type: String,
    },
    street: {
        type: String,
        required: true,
    },
    building: {
        type: String
    },
    postalCode: {
        type: String
    },
    isDefault: {
        type: String,
    }
}, { timestamps: true });


const Address = mongoose.model("Address", AddressSchema);


module.exports = Address;