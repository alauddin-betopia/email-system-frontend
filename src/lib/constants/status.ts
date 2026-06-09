export const registrationStatusFilterOptions = [
    {
        label: "Registered",
        value: "registered",
    },
    {
        label: "Disputed",
        value: "disputed",
    },
    {
        label: "Rejected",
        value: "rejected",
    },
] as const;
export const registrationStatusActionOptions = [
    {
        label: "Registered",
        value: "registered",
    },
    {
        label: "Dispute",
        value: "disputed",
    },
    {
        label: "Reject",
        value: "rejected",
    },
] as const;

export const getRegistrationStatusActionOptions = (
    omitList?: (typeof registrationStatusActionOptions)[number]["value"][]
) => {
    return registrationStatusActionOptions.filter(
        (x) => !omitList?.includes(x.value)
    );
};
export const getRegistrationStatusFilterOptions = (
    omitList?: (typeof registrationStatusFilterOptions)[number]["value"][]
) => {
    return registrationStatusFilterOptions.filter(
        (x) => !omitList?.includes(x.value)
    );
};
