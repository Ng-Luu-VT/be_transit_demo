import { NextRequest } from "next/server";
import { getDb } from "@/src/lib/db";
import { baseOk, baseFail } from "@/src/lib/api-response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function opTimeout<T>(p: Promise<T>, ms: number) {
    return Promise.race<T>([
        p,
        new Promise<T>((_, rej) => setTimeout(() => rej(new Error("OP_TIMEOUT")), ms)) as any,
    ]);
}

export async function GET(_: NextRequest, ctx: { params: Promise<{ place_id: string }> }) {
    try {
        const { place_id } = await ctx.params;
        const db = await getDb();
        const doc = await db.collection("places_reviews").findOne({ place_id });
        if (!doc) return baseFail("Not found", 404, 404);
        return baseOk(doc, 200);
    } catch (err: any) {
        return baseFail(String(err?.message || err), 500, 500);
    }
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ place_id: string }> }) {
    try {
        const { place_id } = await ctx.params;
        const db = await getDb();
        const body = await req.json();
        const res = await db.collection("places_reviews").findOneAndUpdate(
            { place_id },
            { $set: body },
            { returnDocument: "after", maxTimeMS: 3000 }
        );
        if (res === null || !res.value) return baseFail("Not found", 404, 404);
        return baseOk(res.value, 200);
    } catch (err: any) {
        return baseFail(String(err?.message || err), 400, 400);
    }
}

export async function DELETE(_: NextRequest, ctx: { params: Promise<{ place_id: string }> }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
        const { place_id } = await ctx.params;
        const db = await getDb();
        const res = await opTimeout(
            db.collection("places_reviews").findOneAndDelete(
                { place_id },
                // @ts-ignore Node driver v5+ support
                { maxTimeMS: 3000, signal: controller.signal }
            ),
            4000
        );
        clearTimeout(timer);
        if (res === null || !res.value) return baseFail("Not found", 404, 404);
        return baseOk({ ok: true, place_id }, 200);
    } catch (err: any) {
        clearTimeout(timer);
        const msg = String(err?.message || err);
        if (msg === "OP_TIMEOUT" || /aborted|exceeded time limit/i.test(msg)) {
            return baseFail("Delete timed out", 504, 504);
        }
        return baseFail(msg, 500, 500);
    }
}