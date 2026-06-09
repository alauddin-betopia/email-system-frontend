import { useThemeStore } from "@/store/theme-store";
import { Select, SelectProps, Text, TextInput, TextInputProps, ThemeIcon } from "@mantine/core";
import { ReactNode } from "react";
import { CiFilter, CiSearch } from "react-icons/ci";

export default function TableHeader(props: {
    label?: string;
    subtitle?: string;
    icon?: ReactNode;
    filterProps?: SelectProps;
    searchInputProps?: TextInputProps;
    rightSection?: ReactNode;
    leftSection?: ReactNode;
}) {

    const { colorScheme } = useThemeStore();
    const isDark = colorScheme === "dark";
    return (
        <div className="flex flex-col lg:flex-row gap-5 sm:gap-2 mb-5 lg:items-center justify-between">
            {/* <p className={`font-semibold whitespace-nowrap text-sm sm:text-base w-full sm:w-auto text-center sm:text-left mr-5 ${isDark ? "!text-white" : "!text-gray-900"}`}>
                {props.label}
            </p> */}
            <div
                className={`flex items-center gap-3 font-semibold whitespace-nowrap text-sm sm:text-base w-full sm:w-auto mr-5 ${
                    isDark ? "text-white" : "text-gray-900"
                }`}
                >
                <ThemeIcon size="xl" variant="light" color="indigo">
                    {props.icon}
                </ThemeIcon>
                <div className="flex flex-col">
                    {props.label && (
                        <span className="font-bold text-xl">
                            <Text size="xl" fw={700}>{props.label}</Text>
                        </span>
                    )}

                    {props.subtitle && (
                        <span
                            className={`text-xs sm:text-sm ${
                                isDark ? "text-gray-400" : "text-gray-500"
                            }`}
                        >
                            <Text size="sm" c="dimmed">{props.subtitle}</Text>
                        </span>
                    )}
                </div>
            </div>

            <div className="flex flex-wrap justify-end lg:flex-row w-full sm:w-auto items-stretch sm:items-center gap-5">
                {props?.leftSection ?? null}
                {props.searchInputProps ? (
                    (() => {
                        const searchClass = props.searchInputProps?.className as string | undefined;
                        const addBorder = !(searchClass && searchClass.includes("table-search"));
                        return (
                            <TextInput
                                rightSection={<CiSearch size={20} color={isDark ? "#FFFFFF" : "#000000"} />}
                                className={searchClass ?? "w-full sm:w-[200px] md:w-[250px] lg:w-[300px]"}
                                placeholder="Search by keywords"
                                styles={{
                                    input: {
                                        fontSize: "clamp(14px, 2vw, 16px)",
                                        padding: "8px 12px",
                                        border: addBorder ? (isDark ? "1px solid #CED4DA" : "1px solid #CED4DA") : undefined,
                                    },
                                }}
                                variant={isDark ? "unstyled" : "default"}
                                {...props.searchInputProps}
                            />
                        );
                    })()
                ) : null}
                {props.filterProps && (
                    <Select
                        leftSection={<CiFilter size={20} color={isDark ? "#FFFFFF" : "#000000"} />}
                        className="w-full sm:w-auto min-w-[150px]"
                        styles={{
                            input: { 
                                fontSize: "clamp(14px, 2vw, 16px)",
                                padding: "8px 26px",
                                border: isDark ? "1px solid #CED4DA" : "1px solid #CED4DA",
                                },
                        }}
                        variant={isDark ? "unstyled" : "default"}
                        {...props?.filterProps}
                    />
                )}

                {props.rightSection ?? null}
            </div>
        </div>
    );
}
