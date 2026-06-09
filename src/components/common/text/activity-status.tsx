export default function ActivityStatus(props: { status: string }) {
    const className = {
        active: "bg-green-400 text-white",
        inactive: "bg-red-400 text-white",
    }[props.status];
    return (
        <span className={`${className} px-4 py-1 rounded-md`}>
            {props.status.at(0)?.toUpperCase() + props.status.slice(1)}
        </span>
    );
}
