import { NextRequest } from "next/server";
import { getDb } from "@/src/lib/db";                 // dùng Mongoose hoặc native, tuỳ bạn
import TransitTrip from "@/src/models/TransitTrip";
import { baseOk, baseFail, pagingOk, pagingFail, getPagingParams } from "@/src/lib/api-response";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        await getDb();
        const { searchParams } = new URL(req.url);
        const { page, limit } = getPagingParams(searchParams);

        const [items, total] = await Promise.all([
            TransitTrip.find({}).skip((page - 1) * limit).limit(limit).lean(),
            TransitTrip.countDocuments({}),
        ]);

        return pagingOk(items, total, page, limit, 200);
    } catch (err: any) {
        return pagingFail(String(err?.message || err), 1, 20, 500, 500);
    }
}

export async function POST(req: NextRequest) {
    try {
        await getDb();
        const body = await req.json();
        const doc = await TransitTrip.create(body);  // _id tự sinh tại server theo setup của bạn
        return baseOk(doc, 201);
    } catch (err: any) {
        return baseFail(String(err?.message || err), 400, 400);
    }
}
