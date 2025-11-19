import { z } from "zod";

/** Cho phép nhận true/false hoặc "YES"/"NO", rồi convert về boolean */
const BoolFromYesNo = z.union([z.boolean(), z.enum(["YES","NO"])])
    .transform(v => typeof v === "boolean" ? v : v === "YES");

export const Customer = z.object({
    customer_name: z.string().min(1),
    customer_phone: z.string().optional().nullable(),
    number_of_guests: z.coerce.number().int().min(1),
    have_bulky_luggage: BoolFromYesNo
});

/** Create payload KHÔNG có _id và time */
export const TransitLocationCreate = z.object({
    address: z.string().min(1),
    customers: z.array(Customer).optional().default([]),
    create_by: z.string().optional().nullable(),
    // client có thể gửi location_status, nhưng POST sẽ **luôn** ép về "ACTIVE"
    location_status: z.enum(["ACTIVE","INACTIVE"]).optional()
});

/** Update payload (PATCH) */
export const TransitLocationUpdate = z.object({
    address: z.string().min(1).optional(),
    customers: z.array(Customer).optional(),
    update_by: z.string().optional().nullable(),
    location_status: z.enum(["ACTIVE","INACTIVE"]).optional()
});