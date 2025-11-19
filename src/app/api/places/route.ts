import { NextRequest } from "next/server";
import { getDb } from "@/src/lib/db";
import { pagingOk, pagingFail, baseOk, baseFail, getPagingParams } from "@/src/lib/api-response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    try {
        const db = await getDb();
        const { searchParams } = new URL(req.url);
        const { page, limit } = getPagingParams(searchParams);

        // (tuỳ chọn) từ khoá q
        const q = searchParams.get("q")?.trim();
        const filter: any = q ? { $text: { $search: q } } : {};

        const col = db.collection("places_reviews");
        const [items, total] = await Promise.all([
            col.find(filter).skip((page - 1) * limit).limit(limit).toArray(),
            col.countDocuments(filter),
        ]);

        return pagingOk(items, total, page, limit, 200);
    } catch (err: any) {
        return pagingFail(String(err?.message || err), 1, 20, 500, 500);
    }
}

export async function POST(req: NextRequest) {
    try {
        const db = await getDb();
        const body = await req.json();
        const res = await db.collection("places_reviews").insertOne(body);
        return baseOk({ insertedId: res.insertedId }, 201);
    } catch (err: any) {
        return baseFail(String(err?.message || err), 400, 400);
    }
}