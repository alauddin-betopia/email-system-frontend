import { Image, Modal } from "@mantine/core";
import { useState } from "react";
import { AiOutlineClose } from "react-icons/ai";

export default function ImageCard(props: { src: string | null }) {
    const [open, setOpen] = useState(false);
    return (
        <div>
            <div className=" size-10 mx-auto cursor-pointer">
                <Image
                    onClick={() => {
                        setOpen(true);
                    }}
                    height={20}
                    width={20}
                    src={props.src ?? "/images/placeholder.jpg"}
                    alt=""
                    className=" size-full  object-contain"
                />
            </div>
            <Modal
                withCloseButton={false}
                opened={open}
                onClose={() => {
                    setOpen(false);
                }}
            >
                <AiOutlineClose
                    onClick={() => setOpen(false)}
                    className=" float-right cursor-pointer size-5 active:opacity-60"
                />
                <Image
                    height={20}
                    width={20}
                    src={props.src}
                    alt="alt"
                    className=" size-full object-contain "
                />
            </Modal>
        </div>
    );
}
