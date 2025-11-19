import { NextRequest } from "next/server";
import { getDb } from "@/src/lib/db";
import TransitTrip from "@/src/models/TransitTrip";
import { baseOk, baseFail } from "@/src/lib/api-response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function withTimeout<T>(p: Promise<T>, ms: number) {
    return Promise.race<T>([
        p,
        new Promise<T>((_, rej) => setTimeout(() => rej(new Error("OPERATION_TIMEOUT")), ms)) as any,
    ]);
}

export async function GET(_: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
        await getDb();
        const { id } = await ctx.params;
        const doc = await TransitTrip.findById(id).lean();
        if (!doc) return baseFail("Not found", 404, 404);
        return baseOk(doc, 200);
    } catch (err: any) {
        return baseFail(String(err?.message || err), 500, 500);
    }
}

export async function PATCH(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
        await getDb();
        const { id } = await ctx.params;
        const body = await req.json();
        const doc = await TransitTrip.findByIdAndUpdate(id, body, { new: true, runValidators: true });
        if (!doc) return baseFail("Not found", 404, 404);
        return baseOk(doc, 200);
    } catch (err: any) {
        return baseFail(String(err?.message || err), 400, 400);
    }
}

export async function DELETE(_: NextRequest, ctx: { params: Promise<{ id: string }> }) {
    try {
        await getDb();
        const { id } = await ctx.params;

        const q = TransitTrip.findByIdAndDelete(id, { maxTimeMS: 3000 }) as any;
        const doc = await withTimeout(q, 4000);

        if (!doc) return baseFail("Not found", 404, 404);
        return baseOk({ ok: true, id }, 200);
    } catch (err: any) {
        const msg = String(err?.message || err);
        if (msg === "OPERATION_TIMEOUT" || /exceeded time limit/i.test(msg)) {
            return baseFail("Delete timed out", 504, 504);
        }
        return baseFail(msg, 500, 500);
    }
}