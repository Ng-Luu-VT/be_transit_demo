import { NextResponse } from "next/server";

type Status = "success" | "fail";

/** Base response (không phân trang) */
export function baseOk<T>(data: T, code = 200) {
    return NextResponse.json(
        { status: "success" as Status, code, errorMessage: "", data },
        { status: 200 },
    );
}

export function baseFail(errorMessage: string, code = 400, httpStatus?: number) {
    return NextResponse.json(
        { status: "fail" as Status, code, errorMessage, data: null },
        { status: httpStatus ?? (code >= 500 ? 500 : 400) },
    );
}

/** Paging response */
export function pagingOk<T>(items: T[], total: number, page: number, limit: number, code = 200) {
    return NextResponse.json(
        { status: "success" as Status, code, page, limit, items, total },
        { status: 200 },
    );
}

export function pagingFail(errorMessage: string, page: number, limit: number, code = 400, httpStatus?: number) {
    return NextResponse.json(
        { status: "fail" as Status, code, page, limit, items: [], total: 0, errorMessage },
        { status: httpStatus ?? (code >= 500 ? 500 : 400) },
    );
}

/** Parse page & limit từ URLSearchParams với default và clamp */
export function getPagingParams(searchParams: URLSearchParams, defPage = 1, defLimit = 20, maxLimit = 100) {
    const page = Math.max(Number(searchParams.get("page") || defPage), 1);
    const limit = Math.min(Math.max(Number(searchParams.get("limit") || defLimit), 1), maxLimit);
    return { page, limit };
}
