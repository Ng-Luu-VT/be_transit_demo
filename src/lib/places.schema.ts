import { z } from "zod";

export const GeoPoint = z.object({
    type: z.literal("Point"),
    coordinates: z.tuple([z.number(), z.number()]) // [lng, lat]
});

export const Staff = z.object({ id: z.string().min(1), name: z.string().min(1) });
export const Owner = z.object({ id: z.string().min(1), name: z.string().min(1) });

export const TransitLocationCreate = z.object({
    title: z.string().min(1),
    address: z.string().min(1),
    location: GeoPoint,
    types: z.array(z.string()).optional().nullable(),
    google_maps_url: z.url().optional().nullable(),
    note: z.string().optional().nullable(),
    thumbnail_url: z.url().optional().nullable(),
    owner: Owner.optional().nullable(),
    allocated_staff: z.array(Staff).optional().nullable()
});

// PATCH cho phép cập nhật các field, server sẽ luôn set time_update
export const TransitLocationUpdate = z.object({
    title: z.string().min(1).optional(),
    address: z.string().min(1).optional(),
    location: GeoPoint.optional(),
    types: z.array(z.string()).optional().nullable(),
    google_maps_url: z.url().optional().nullable(),
    note: z.string().optional().nullable(),
    thumbnail_url: z.url().optional().nullable(),
    owner: Owner.optional().nullable(),
    allocated_staff: z.array(Staff).optional().nullable()
});