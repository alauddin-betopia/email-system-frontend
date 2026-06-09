import { Flex, Group, Pagination, Select } from "@mantine/core";

type TablePaginationProps = {
    total: number; // total items
    page: number;
    perPage: number;
    onPageChange: (page: number) => void;
    onPerPageChange: (perPage: number) => void;
};

export default function TablePagination({
    total,
    page,
    perPage,
    onPageChange,
    onPerPageChange,
}: TablePaginationProps) {
    const pageCount = Math.ceil(total / perPage);

    return (
        <Flex
            justify="space-between"
            align="center"
            mt={20}
            className="flex-col sm:flex-row gap-4 sm:gap-0"
        >
            <Flex align="center" gap={10} className="text-sm">
                <p className="text-xs sm:text-sm">Show</p>
                <Select
                    style={{ width: 70 }}
                    size="sm"
                    value={perPage.toString()}
                    onChange={(v) => v && onPerPageChange(Number(v))}
                    data={[
                        { label: "10", value: "10" },
                        { label: "15", value: "15" },
                        { label: "20", value: "20" },
                        { label: "30", value: "30" },
                        { label: "40", value: "40" },
                        { label: "50", value: "50" },
                    ]}
                />
                <p className="text-xs sm:text-sm whitespace-nowrap"> From {pageCount} pages</p>
            </Flex>
            <Pagination.Root
                value={page}
                onChange={onPageChange}
                total={pageCount}
                size="sm"
            >
                <Group gap={3} justify="center" className="flex-wrap">
                    <Pagination.First className="hidden sm:flex" />
                    <Pagination.Previous />
                    <Pagination.Items />
                    <Pagination.Next />
                    <Pagination.Last className="hidden sm:flex" />
                </Group>
            </Pagination.Root>
        </Flex>
    );
}
