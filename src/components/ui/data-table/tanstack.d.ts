import "@tanstack/react-table";

declare module "@tanstack/react-table" {
    interface ColumnMeta<TData extends object, TValue> {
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
