// src/lib/transitTrip.schema.ts
import { z } from "zod";

const hex32 = z.string().regex(/^[a-f0-9]{32}$/);

const Customer = z.object({
    customer_name: z.string(),
    customer_phone: z.string().nullable().optional(),
    number_of_guests: z.number().int().min(1),
    have_bulky_luggage: z.boolean(),
});

const LocationBase = z.object({
    _id: hex32,
    address: z.string(),
    customers: z.array(Customer).nullable().optional(),
    location_status: z.enum(["ACTIVE", "INACTIVE"]),
});

export const CreateTransitTripSchema = z.object({
    // _id không còn ở schema tạo mới
    trip: z.object({
        id: z.string(),
        departure_time: z.coerce.date(),
        license_plate_number: z.string().nullable().optional(),
    }),
    office_transit: z.object({ id: z.string(), name: z.string() }).nullable().optional(),
    pickup_locations: z.array(LocationBase).nullable().optional(),
    drop_off_locations: z.array(LocationBase).nullable().optional(),
    create_by: z.string().nullable().optional(),
    create_at: z.coerce.date().optional(), // có thể để server set mặc định
    update_by: z.string().nullable().optional(),
    update_at: z.coerce.date().nullable().optional(),
    node_status: z.enum(["DEPARTED", "IN_TRANSIT", "COMPLETED"]),
});
export type CreateTransitTripInput = z.infer<typeof CreateTransitTripSchema>;

// Cho PATCH: cho phép partial, nhưng cấm đổi _id
export const UpdateTransitTripSchema = CreateTransitTripSchema.partial().extend({
    _id: z.never().optional(), // nếu gửi _id -> lỗi
});