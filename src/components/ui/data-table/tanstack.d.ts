import "@tanstack/react-table";
import type { RowData } from "@tanstack/react-table";

declare module "@tanstack/react-table" {
    interface ColumnMeta<TData extends RowData, TValue> {
        align?: "left" | "center" | "right";

        truncate?: boolean;

        sticky?: "left" | "right";

        variant?:
            | "text"
            | "badge"
            | "status"
            | "avatar"
            | "progress"
            | "date"
            | "actions";

        minWidth?: number;

        maxWidth?: number;

        className?: string;
    }
}
