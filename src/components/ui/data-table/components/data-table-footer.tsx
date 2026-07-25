import { Table, Row } from "@tanstack/react-table";

type DataTableFooterProps<T extends object> = {
    table: Table<T>;
    filteredRows: Row<T>[];
    selectedCount: number;
    recordLabel: string;
};
