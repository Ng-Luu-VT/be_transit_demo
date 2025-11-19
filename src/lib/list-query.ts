import { z } from "zod";

/** Query từ URL */
const RawQuery = z.object({
    keySearch: z.string().optional(), // ⬅️ thay q -> keySearch
    page: z.string().optional(),
    limit: z.string().optional(),
    owner_id: z.string().optional(),
    staff_id: z.string().optional(),
    type: z.string().optional(),
    phone: z.string().optional(),
    status: z.string().optional(),
    near: z.string().optional(),    // "lng,lat" (nếu sau này cần)
    radius: z.string().optional()
});

export type ListQuery = {
    keySearch?: string;             // ⬅️ thay q -> keySearch
    page: number;
    limit: number;
    owner_id?: string;
    staff_id?: string;
    type?: string;
    phone?: string;
    status?: string;
    near?: { lng: number; lat: number; radius?: number };
};

export function parseListQuery(sp: URLSearchParams): ListQuery {
    const raw = RawQuery.parse(Object.fromEntries(sp.entries()));

    const page = Math.max(1, Number(raw.page ?? 1));
    const limit = Math.min(Math.max(1, Number(raw.limit ?? 20)), 100);

    let near: ListQuery["near"];
    if (raw.near) {
        const [lngStr, latStr] = raw.near.split(",");
        const lng = Number(lngStr), lat = Number(latStr);
        if (!Number.isNaN(lng) && !Number.isNaN(lat)) {
            const r = raw.radius ? Number(raw.radius) : undefined;
            near = { lng, lat, radius: r && r > 0 ? r : undefined };
        }
    }

    return {
        keySearch: raw.keySearch || undefined,
        page,
        limit,
        owner_id: raw.owner_id || undefined,
        staff_id: raw.staff_id || undefined,
        type: raw.type || undefined,
        phone: raw.phone || undefined,
        status: raw.status || undefined,
        near
    };
}

/** Tạo Mongo filter cho transit_locations / places_* */
export function buildPlacesFilter(q: ListQuery) {
    const filter: any = {};
    if (q.keySearch) filter.$text = { $search: q.keySearch };          // ⬅️ dùng keySearch
    if (q.type) filter.types = { $elemMatch: { $eq: q.type } };
    if (q.owner_id) filter["owner.id"] = q.owner_id;
    if (q.staff_id) filter["allocated_staff.id"] = q.staff_id;
    if (q.phone) filter["customers.customer_phone"] = q.phone;
    if (q.status) filter.location_status = q.status;

    if (q.near) {
        filter.location = {
            $near: {
                $geometry: { type: "Point", coordinates: [q.near.lng, q.near.lat] },
                ...(q.near.radius ? { $maxDistance: q.near.radius } : {})
            }
        };
    }
    return filter;
}