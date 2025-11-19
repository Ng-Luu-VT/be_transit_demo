// src/lib/db.ts
import { MongoClient, Db } from "mongodb";

const uri = process.env.MONGODB_URI!;
const dbName = process.env.MONGODB_DB!;
if (!uri) throw new Error("Missing MONGODB_URI");
if (!dbName) throw new Error("Missing MONGODB_DB");

type GlobalWithMongo = typeof global & {
    _mongoClient?: MongoClient;
    _mongoDb?: Db;
    _mongoPromise?: Promise<Db>;
    _indexesReady?: boolean;
};

const g = global as GlobalWithMongo;

async function ensureIndexes(db: Db) {
    if (g._indexesReady) return;
    const col = db.collection("places_reviews");
    await Promise.allSettled([
        col.createIndex({ place_id: 1 }, { name: "ux_place_id", unique: true }),
        col.createIndex({ location: "2dsphere" }, { name: "geo_location" }),
        col.createIndex(
            { title: "text", address: "text", types: "text", note: "text" },
            { name: "text_title_address_types_note" }
        ),
        col.createIndex({ "owner.id": 1 }, { name: "owner_id" }),
        col.createIndex({ time_created: -1 }, { name: "time_created_desc" }),
    ]);
    g._indexesReady = true;
}

export async function getDb(): Promise<Db> {
    if (g._mongoDb) return g._mongoDb;
    if (g._mongoPromise) return g._mongoPromise;

    g._mongoPromise = (async () => {
        const client = new MongoClient(uri, {
            ignoreUndefined: true,
            appName: "be_demo",
            maxPoolSize: 20,
            serverSelectionTimeoutMS: 10000, // tránh treo lâu khi không kết nối được
        });
        await client.connect();
        const db = client.db(dbName);
        await ensureIndexes(db);

        g._mongoClient = client;
        g._mongoDb = db;
        return db;
    })();

    return g._mongoPromise;
}

// (tuỳ chọn, hữu ích cho test)
export async function closeDb() {
    if (g._mongoClient) {
        await g._mongoClient.close();
        g._mongoClient = undefined;
        g._mongoDb = undefined;
        g._mongoPromise = undefined;
        g._indexesReady = false;
    }
}