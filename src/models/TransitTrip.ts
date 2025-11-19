// src/models/TransitTrip.ts
import mongoose, { Schema, models, model } from "mongoose";
import crypto from "crypto";

const CustomerSchema = new Schema({
    customer_name: { type: String, required: true },
    customer_phone: { type: String, default: null },
    number_of_guests: { type: Number, min: 1, required: true },
    have_bulky_luggage: { type: Boolean, required: true },
}, { _id: false });

const LocationBaseSchema = new Schema({
    _id: { type: String, match: /^[a-f0-9]{32}$/, required: true },
    address: { type: String, required: true },
    customers: { type: [CustomerSchema], default: null },
    location_status: { type: String, enum: ["ACTIVE","INACTIVE"], required: true },
}, { _id: false });

const TransitTripSchema = new Schema({
    _id: {
        type: String,
        match: /^[a-f0-9]{32}$/,
        required: true,
        default: () => crypto.randomBytes(16).toString("hex"), // <-- _id tự sinh
    },
    trip: {
        id: { type: String, required: true },
        departure_time: { type: Date, required: true },
        license_plate_number: { type: String, default: null },
    },
    office_transit: { id: String, name: String },
    pickup_locations: { type: [LocationBaseSchema], default: null },
    drop_off_locations: { type: [LocationBaseSchema], default: null },
    create_by: { type: String, default: null },
    create_at: { type: Date, default: () => new Date() }, // có mặc định
    update_by: { type: String, default: null },
    update_at: { type: Date, default: null },
    node_status: { type: String, enum: ["DEPARTED","IN_TRANSIT","COMPLETED"], required: true },
}, { versionKey: false, collection: "transit_trip" });

export default models.TransitTrip || model("TransitTrip", TransitTripSchema);