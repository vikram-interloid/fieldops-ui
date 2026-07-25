import { Table, ColumnDef } from "@tanstack/react-table";

type DataTableBodyProps<T extends object> = {
    table: Table<T>;
    tableColumns: ColumnDef<T>[];
    loading: boolean;
    emptyMessage: string;
};
