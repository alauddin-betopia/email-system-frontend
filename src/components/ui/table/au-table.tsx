"use client";
import {
    Box,
    Checkbox,
    Skeleton,
    Table,
    TableProps,
    Text,
    useMantineColorScheme,
} from "@mantine/core";

import {
    HTMLAttributes,
    ReactNode,
    useCallback,
    useMemo,
    useState,
} from "react";
import { FiArrowDown, FiArrowUp } from "react-icons/fi";
import TablePagination from "./table-pagination";

export type SortOrder = "asc" | "desc";

export type TableColumn<T> = {
    hidden?: boolean;
    label: ReactNode;
    accessor: keyof T | string;
    align?: "left" | "center" | "right";
    width?: string;
    sortable?: boolean;
    render?: (data: T) => React.ReactNode;
    className?: HTMLAttributes<HTMLElement>["className"];
    wrapText?: boolean;
    fixed?: "horizontal" | "vertical" | "both";
    isLoading?: boolean;
};

type PaginationProps = {
    total: number;
    page: number;
    perPage: number;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
    cellAlignment?: "left" | "center" | "right";
    headerAlignment?: "left" | "center" | "right";
};

type AUTableProps<T extends { id: string | number }> = {
    columns: TableColumn<T>[];
    data: T[];
    selectable?: boolean;
    loading?: boolean;

    /** Controlled selection (optional) */
    selectedIds?: Array<string | number>;
    onSelectedIdsChange?: (ids: Array<string | number>) => void;

    unCollapsedIds?: Array<string | number>;
    onUnCollapsedIdsChange?: (ids: Array<string | number>) => void;
    unCollapsedComponent?: (rowData: T) => ReactNode;

    /** Sorting */
    sortBy?: string;
    sortOrder?: SortOrder;
    onSort?: (sortBy: string, sortOrder: SortOrder) => void;

    /** Optional pagination */
    pagination?: PaginationProps;
} & Omit<TableProps, "data">;

const getFixedStyles = (
    fixed?: "horizontal" | "vertical" | "both",
    position?: "left" | "right",
    isDark?: boolean,
    isSelected?: boolean
): React.CSSProperties => {
    const baseStyles: React.CSSProperties = {};

    if (!fixed) return baseStyles;

    const bgColor = isSelected
        ? isDark
            ? "rgba(37, 99, 235, 0.4)"
            : "rgba(191, 219, 254, 1)"
        : isDark
        ? "#1A1B1E"
        : "#ffffff";

    if (fixed === "horizontal" || fixed === "both") {
        baseStyles.position = "sticky";
        baseStyles[position === "right" ? "right" : "left"] = 0;
        baseStyles.zIndex = position === "right" ? 2 : 3;
        baseStyles.backgroundColor = bgColor;
        baseStyles.boxShadow =
            position === "right"
                ? "-2px 0 4px rgba(0, 0, 0, 0.1)"
                : "2px 0 4px rgba(0, 0, 0, 0.1)";
    }

    if (fixed === "vertical" || fixed === "both") {
        baseStyles.position = "sticky";
        baseStyles.top = 0;
        baseStyles.zIndex = (baseStyles.zIndex as number) || 1;
    }

    return baseStyles;
};

const getFixedThStyles = (
    fixed?: "horizontal" | "vertical" | "both",
    position?: "left" | "right",
    isDark?: boolean
): React.CSSProperties => {
    const baseStyles: React.CSSProperties = {};

    if (!fixed) return baseStyles;

    const bgColor = isDark ? "#2C2E33" : "#f8f9fa";

    if (fixed === "horizontal" || fixed === "both") {
        baseStyles.position = "sticky";
        baseStyles[position === "right" ? "right" : "left"] = 0;
        baseStyles.zIndex = position === "right" ? 3 : 4;
        baseStyles.backgroundColor = bgColor;
        baseStyles.boxShadow =
            position === "right"
                ? "-2px 0 4px rgba(0, 0, 0, 0.1)"
                : "2px 0 4px rgba(0, 0, 0, 0.1)";
    }

    if (fixed === "vertical" || fixed === "both") {
        baseStyles.position = "sticky";
        baseStyles.top = 0;
        baseStyles.zIndex = (baseStyles.zIndex as number) || 2;
        baseStyles.backgroundColor = bgColor;
    }

    return baseStyles;
};

export default function AUTable<T extends { id: string | number }>(
    props: AUTableProps<T>
) {
    const {
        columns,
        data,
        selectable = true,
        selectedIds: controlledSelectedIds,
        onSelectedIdsChange,
        unCollapsedIds: controlledUnCollapsedIds,
        // onUnCollapsedIdsChange = () => {},
        unCollapsedComponent,
        loading = false,
        pagination,
        sortBy: controlledSortBy,
        sortOrder: controlledSortOrder,
        onSort,
        ...rest
    } = props;

    const { colorScheme } = useMantineColorScheme();
    const isDark = colorScheme === "dark";

    const [internalSelectedIds, setInternalSelectedIds] = useState<
        Array<string | number>
    >([]);
    const [internalSortBy, setInternalSortBy] = useState<string>("");
    const [internalSortOrder, setInternalSortOrder] =
        useState<SortOrder>("asc");

    const selectedIds = controlledSelectedIds ?? internalSelectedIds;
    const sortBy = controlledSortBy ?? internalSortBy;
    const sortOrder = controlledSortOrder ?? internalSortOrder;

    /** Validate fixed columns - warn in console for production issues */
    const validateFixedColumns = useCallback(() => {
        const visibleColumns = columns.filter((col) => !col.hidden);
        const fixedColumns = visibleColumns.filter(
            (col) =>
                col.fixed === "horizontal" ||
                col.fixed === "vertical" ||
                col.fixed === "both"
        );

        const lastColumn = visibleColumns[visibleColumns.length - 1];
        if (
            lastColumn &&
            (lastColumn.fixed === "horizontal" || lastColumn.fixed === "both")
        ) {
            console.warn(
                "[AUTable] The last column should not have horizontal fixed positioning. " +
                    "This will cause the column to always overlap with scrollable content. " +
                    "Consider removing fixed positioning from the last column or using only 'vertical' fixed."
            );
        }

        let leftFixedCount = 0;
        for (const col of visibleColumns) {
            if (col.fixed === "horizontal" || col.fixed === "both") {
                leftFixedCount++;
            } else {
                break;
            }
        }

        if (leftFixedCount > 3) {
            console.warn(
                `[AUTable] ${leftFixedCount} columns are horizontally fixed from the left. ` +
                    "Consider limiting fixed columns to 2-3 for better UX."
            );
        }

        const fixedWithoutWidth = fixedColumns.some((col) => !col.width);
        if (fixedWithoutWidth) {
            console.warn(
                "[AUTable] Fixed columns should have explicit width property. " +
                    "Columns without width may cause layout issues."
            );
        }

        return true;
    }, [columns]);

    useMemo(() => validateFixedColumns(), [validateFixedColumns]);

    /** Selection logic */
    const updateSelection = useCallback(
        (ids: Array<string | number>) => {
            if (onSelectedIdsChange) onSelectedIdsChange(ids);
            else setInternalSelectedIds(ids);
        },
        [onSelectedIdsChange]
    );

    const toggleRow = useCallback(
        (id: string | number, checked: boolean) => {
            updateSelection(
                checked
                    ? [...selectedIds, id]
                    : selectedIds.filter((i) => i !== id)
            );
        },
        [selectedIds, updateSelection]
    );

    const toggleAll = useCallback(
        (checked: boolean) => {
            updateSelection(checked ? data.map((d) => d.id) : []);
        },
        [data, updateSelection]
    );

    /** Sorting logic */
    const handleSort = useCallback(
        (columnAccessor: string) => {
            let newSortOrder: SortOrder = "asc";

            if (sortBy === columnAccessor && sortOrder === "asc") {
                newSortOrder = "desc";
            }

            if (onSort) {
                onSort(columnAccessor, newSortOrder);
            } else {
                setInternalSortBy(columnAccessor);
                setInternalSortOrder(newSortOrder);
            }
        },
        [sortBy, sortOrder, onSort]
    );

    /** Calculate fixed column positions with safety checks */
    const fixedPositions = useMemo(() => {
        const visibleColumns = columns.filter((col) => !col.hidden);
        const positions: Record<
            number,
            { position: "left" | "right"; offset: number }
        > = {};
        let leftOffset = 0;
        let rightOffset = 0;

        for (let i = 0; i < visibleColumns.length - 1; i++) {
            const col = visibleColumns[i];
            if (col.fixed === "horizontal" || col.fixed === "both") {
                const originalIndex = columns.indexOf(col);
                positions[originalIndex] = {
                    position: "left",
                    offset: leftOffset,
                };
                const colWidth = parseInt(col.width || "100") || 100;
                leftOffset += colWidth;
            } else {
                break;
            }
        }

        for (let i = visibleColumns.length - 1; i >= 0; i--) {
            const col = visibleColumns[i];
            const originalIndex = columns.indexOf(col);

            if (positions[originalIndex]) continue;

            if (col.fixed === "horizontal" || col.fixed === "both") {
                positions[originalIndex] = {
                    position: "right",
                    offset: rightOffset,
                };
                const colWidth = parseInt(col.width || "100") || 100;
                rightOffset += colWidth;
            } else {
                break;
            }
        }

        return positions;
    }, [columns]);

    /** Render table rows */
    const rows = useMemo(() => {
        if (loading) {
            return Array.from({ length: 20 }).map((_, index) => (
                <Table.Tr key={`skeleton-${index}`}>
                    {selectable && (
                        <Table.Td style={{ padding: "12px 16px" }}>
                            <Skeleton height={20} />
                        </Table.Td>
                    )}
                    {columns
                        ?.filter((x) => !Boolean(x?.hidden))
                        .map((_, colIndex) => (
                            <Table.Td
                                key={colIndex}
                                style={{ padding: "12px 16px" }}
                            >
                                <Skeleton height={20} />
                            </Table.Td>
                        ))}
                </Table.Tr>
            ));
        }

        if (data.length === 0) {
            return (
                <Table.Tr key="no-data">
                    <Table.Td colSpan={columns.length + (selectable ? 1 : 0)}>
                        <Text ta="center" c="dimmed" py="md">
                            No data available
                        </Text>
                    </Table.Td>
                </Table.Tr>
            );
        }

        return data.map((element, elIdx) => (
            <>
                <Table.Tr
                    key={String(element.id)}
                    className={
                        selectedIds.includes(element.id)
                            ? isDark
                                ? "bg-blue-900/40"
                                : "bg-blue-100"
                            : ""
                    }
                >
                    {selectable && (
                        <Table.Td style={{ padding: "12px 16px" }}>
                            <Checkbox
                                aria-label="Select row"
                                checked={selectedIds.includes(element.id)}
                                onChange={(e) =>
                                    toggleRow(
                                        element.id,
                                        e.currentTarget.checked
                                    )
                                }
                            />
                        </Table.Td>
                    )}
                    {columns
                        ?.filter((x) => !Boolean(x?.hidden))
                        .map((col, colIndex) => {
                            const fixedPos = fixedPositions[colIndex];
                            const isSelected = selectedIds.includes(element.id);
                            const fixedStyle = fixedPos
                                ? {
                                      [fixedPos.position]: `${fixedPos.offset}px`,
                                      ...getFixedStyles(
                                          col.fixed,
                                          fixedPos.position,
                                          isDark,
                                          isSelected
                                      ),
                                  }
                                : {};

                            return (
                                <Table.Td
                                    align={col.align}
                                    w={col.width}
                                    key={colIndex}
                                    // className="whitespace-pre-wrap!"
                                    style={{
                                        padding: "12px 16px",
                                        whiteSpace: col.wrapText
                                            ? "wrap"
                                            : "nowrap",
                                        minWidth: col.width || "auto",
                                        ...fixedStyle,
                                    }}
                                >
                                    <span className={col.className ?? ""}>
                                        {col.render
                                            ? col.render(element)
                                            : getValueByAccessorPath(
                                                  element as T &
                                                      Record<string, unknown>,
                                                  col.accessor as string
                                              )}
                                    </span>
                                </Table.Td>
                            );
                        })}
                </Table.Tr>
                {controlledUnCollapsedIds
                    ?.map((x) => x.toString())
                    .includes(element.id.toString()) && (
                    <Table.Tr key={`expanded-${elIdx}`}>
                        {selectable && <Table.Td />}
                        <Table.Td
                            colSpan={
                                columns.filter((x) => !x.hidden).length +
                                (selectable ? 1 : 0)
                            }
                            className={`p-4 ${isDark ? "bg-dark-8" : "bg-gray-50"}`}
                        >
                            {unCollapsedComponent ? (
                                <div className="flex justify-between">
                                    <div>{unCollapsedComponent(element)}</div>
                                    {/* <div
                                        className="cursor-pointer text-blue-600"
                                        onClick={() =>
                                            onUnCollapsedIdsChange(
                                                controlledUnCollapsedIds.filter(
                                                    (x) =>
                                                        x.toString() !==
                                                        element.id.toString()
                                                )
                                            )
                                        }
                                    >
                                        <AiOutlineClose size={20} />
                                    </div> */}
                                </div>
                            ) : null}
                        </Table.Td>
                    </Table.Tr>
                )}
            </>
        ));
    }, [
        loading,
        data,
        selectedIds,
        isDark,
        selectable,
        columns,
        pagination,
        toggleRow,
        fixedPositions,
        controlledUnCollapsedIds,
        unCollapsedComponent,
    ]);

    return (
        <Box className="relative w-full">
            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    height: 20px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background-color: ${isDark ? "#30334E" : "#f7fafc"};
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: ${isDark ? "#30334E" : "#cbd5e0"};
                    border-radius: 4px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background-color: ${isDark ? "#30334E" : "#a0aec0"};
                }
                .sortable-header {
                    cursor: pointer;
                    user-select: none;
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    transition: opacity 0.2s;
                }
                .sortable-header:hover {
                    opacity: 0.7;
                }
            `}</style>
            <Box
                // className="table-responsive w-full rounded-lg shadow-sm custom-scrollbar h-[70vh] "
                className={`table-responsive w-full rounded-lg shadow-sm custom-scrollbar ${isDark ? "border border-gray-800" : "border border-gray-200"}`}
                style={{
                    overflowX: "auto",
                    // maxHeight: "70vh", 
                    maxHeight: "calc(100vh - 180px)",
                    overflowY: "auto",
                    WebkitOverflowScrolling: "touch",
                    scrollbarWidth: "thin",
                    scrollbarColor: isDark
                        ? "#4a5568 #1a202c"
                        : "#cbd5e0 #f7fafc",
                }}
                onMouseLeave={() => {}}
            >
                <Table
                    // striped
                    highlightOnHover
                    withRowBorders
                    stickyHeader
                    stickyHeaderOffset={0}
                    // withRowBorders={false}
                    // withTableBorder
                    // withColumnBorders
                    {...rest}
                    className={isDark ? " border-gray-800 text-gray-200" : ""}
                    // style={{
                    //     // minWidth: "600px",
                    //     width: "100%",
                    //     // tableLayout: "auto",
                    //     // color: isDark ? "var(--mantine-color-dark-0)" : "inherit",
                    //
                    // }}
                    styles={{
                        thead: {
                        // This ensures the background color is applied to the TH elements
                        backgroundColor: isDark ? "#30334E" : "var(--mantine-color-gray-1)",
                        },
                        th: {
                        // Crucial: Sticky headers need the background on the TH itself
                        backgroundColor: isDark ? "#30334E" : "var(--mantine-color-gray-1)",
                        }
                    }}
                >
                    <Table.Thead
                        bg={isDark ? "#30334E" : "gray.1"}
                        // style={{ position: "sticky", top: 0, zIndex: 1 }}
                    >
                        <Table.Tr>
                            {selectable && (
                                <Table.Th
                                    w={20}
                                    className={isDark ? "border-gray-700" : ""}
                                    style={{ padding: "12px 16px" }}
                                >
                                    <Checkbox
                                        aria-label="Select all"
                                        checked={
                                            selectedIds.length > 0 &&
                                            selectedIds.length === data.length
                                        }
                                        indeterminate={
                                            selectedIds.length > 0 &&
                                            selectedIds.length < data.length
                                        }
                                        onChange={(e) =>
                                            toggleAll(e.currentTarget.checked)
                                        }
                                    />
                                </Table.Th>
                            )}
                            {columns
                                ?.filter((x) => !Boolean(x?.hidden))
                                .map((col, index) => {
                                    const fixedPos = fixedPositions[index];
                                    const fixedThStyle = fixedPos
                                        ? {
                                              [fixedPos.position]: `${fixedPos.offset}px`,
                                              ...getFixedThStyles(
                                                  col.fixed,
                                                  fixedPos.position,
                                                  isDark
                                              ),
                                          }
                                        : {};

                                    const isSorted = sortBy === col.accessor;

                                    return (
                                        <Table.Th
                                            key={index}
                                            align={col.align}
                                            onClick={() => {
                                                if (col.sortable) {
                                                    handleSort(
                                                        col.accessor as string
                                                    );
                                                }
                                            }}
                                            style={{
                                                width: col.width ?? "auto",
                                                whiteSpace: "nowrap",
                                                padding: "12px 16px",
                                                ...fixedThStyle,
                                            }}
                                            className={
                                                col.sortable
                                                    ? "sortable-header"
                                                    : ""
                                            }
                                        >
                                            <div
                                                style={{
                                                    display: "flex",
                                                    alignItems: "center",
                                                    gap: "6px",
                                                    userSelect: "none",
                                                    cursor: col.sortable
                                                        ? "pointer"
                                                        : "auto",
                                                }}
                                            >
                                                {typeof col.label === "string" ? (
                                                    <Text
                                                        size="sm"
                                                        fw={600}
                                                        c={
                                                            isDark ? "gray.0" : "dark.9"
                                                        }
                                                    >
                                                        {col.label}
                                                    </Text>
                                                ) : (
                                                    col.label
                                                )}
                                                {col.sortable && (
                                                    <span
                                                        style={{
                                                            display: "flex",
                                                            alignItems:
                                                                "center",
                                                        }}
                                                    >
                                                        <FiArrowUp
                                                            color={
                                                                isSorted &&
                                                                sortOrder ===
                                                                    "asc"
                                                                    ? "black"
                                                                    : "gray"
                                                            }
                                                            size={16}
                                                            // stroke={1.5}
                                                        />
                                                        <FiArrowDown
                                                            color={
                                                                isSorted &&
                                                                sortOrder ===
                                                                    "desc"
                                                                    ? "black"
                                                                    : "gray"
                                                            }
                                                            size={16}
                                                            // stroke={1.5}
                                                        />
                                                    </span>
                                                )}
                                            </div>
                                        </Table.Th>
                                    );
                                })}
                        </Table.Tr>
                    </Table.Thead>
                    <Table.Tbody>{rows}</Table.Tbody>
                </Table>
            </Box>

            {pagination && !loading && (
                <TablePagination
                    total={pagination.total}
                    page={pagination.page}
                    perPage={pagination.perPage}
                    onPageChange={pagination.onPageChange}
                    onPerPageChange={pagination.onPerPageChange}
                />
            )}
        </Box>
    );
}

/** Helper: access deep object values like "user.name.first" */
export function getValueByAccessorPath<T extends object>(
    obj: T,
    path: string
): ReactNode {
    if (!path.includes(".")) {
        const key = path as keyof T;
        return (obj?.[key] ?? null) as ReactNode;
    }

    return (path.split(".").reduce<unknown>((acc, key) => {
        if (acc && typeof acc === "object" && key in acc)
            return (acc as Record<string, unknown>)[key];
        return undefined;
    }, obj) ?? null) as ReactNode;
}

