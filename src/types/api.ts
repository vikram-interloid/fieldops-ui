export interface RequestOptions {
    body?: unknown;
    token?: string;
    signal?: AbortSignal;
    auth?: boolean;
    _retried?: boolean;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
}

export interface PaginatedResponse<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
}
