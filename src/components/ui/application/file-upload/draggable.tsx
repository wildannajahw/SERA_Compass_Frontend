import { type ComponentProps, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { FileIcon } from "@/components/ui/icons";

interface DraggableProps {
    /** File name shown under the icon. The file handed to the drop zone carries the same name. */
    name: string;
    /** MIME type of the pretend file. It also picks the icon unless `fileIconType` is set. */
    type: string;
    /** Picks a different file icon than the one `type` would give. */
    fileIconType?: ComponentProps<typeof FileIcon>["type"];
    /** Which look of the file icon to use. */
    theme?: ComponentProps<typeof FileIcon>["variant"];
    /** Size of the pretend file in bytes. The file is filled with that many random bytes when dropped. */
    size: number;
}

type PagePoint = { x: number; y: number };

/** Finds the area the chip may move in and the drop zone it should deliver to. */
const locateTargets = (chip: HTMLElement) => {
    const area = chip.closest<HTMLElement>("[data-drag-constraint]");
    const zones = document.querySelectorAll<HTMLElement>("[data-dropzone]");
    // With several drop zones on the page, prefer the one that shares this chip's drag area.
    const zone = area && zones.length > 1 ? area.querySelector<HTMLElement>("[data-dropzone]") : (zones[0] ?? null);
    return { area, zone };
};

/** Whether a pointer position (in page coordinates) is over the element. */
const isOver = (element: HTMLElement, point: PagePoint) => {
    const box = element.getBoundingClientRect();
    const x = point.x - window.scrollX;
    const y = point.y - window.scrollY;
    return x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
};

const dragSignal = (kind: "dragover" | "dragleave") => new DragEvent(kind, { bubbles: true, cancelable: true });

/** Builds a drop event that carries one file of random content. */
const makeDropEvent = (name: string, type: string, size: number) => {
    const bytes = new Uint8Array(size);
    for (let index = 0; index < size; index += 1) bytes[index] = Math.floor(Math.random() * 256);

    const modifiedAt = new Date();
    const file = new File([bytes.buffer], name, { type, lastModified: modifiedAt.getTime() });
    const description = JSON.stringify({
        name,
        size,
        type,
        lastModified: modifiedAt.getTime(),
        lastModifiedDate: modifiedAt.toISOString(),
        webkitRelativePath: "",
    });

    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    const drop = new DragEvent("drop", { dataTransfer, bubbles: true, cancelable: true });
    Object.defineProperty(drop.dataTransfer, "getData", { value: () => description });
    return drop;
};

/** A file chip that can be dragged onto a `FileUpload.DropZone` to try out an upload without a real file. */
export function Draggable({ name, type, size, fileIconType, theme }: DraggableProps) {
    const chipRef = useRef<HTMLDivElement | null>(null);
    const areaRef = useRef<HTMLElement | null>(null);
    const zoneRef = useRef<HTMLElement | null>(null);

    const scaleTarget = useMotionValue(1);
    const scale = useSpring(scaleTarget, { stiffness: 300, damping: 30, bounce: 0.1 });

    useEffect(() => {
        if (!chipRef.current) return;
        const { area, zone } = locateTargets(chipRef.current);
        if (area) areaRef.current = area;
        zoneRef.current = zone;
    }, []);

    const whileDragging = (point: PagePoint) => {
        const zone = zoneRef.current;
        if (!zone) return;
        zone.dispatchEvent(dragSignal(isOver(zone, point) ? "dragover" : "dragleave"));
    };

    const afterDragging = (point: PagePoint) => {
        const zone = zoneRef.current;
        if (!zone || !isOver(zone, point)) return;
        zone.dispatchEvent(makeDropEvent(name, type, size));
        // The chip shrinks away once the drop zone has taken the file.
        scale.set(0);
    };

    return (
        <motion.div
            ref={chipRef}
            tabIndex={0}
            drag
            dragMomentum={false}
            dragConstraints={areaRef}
            onDrag={(_event, info) => whileDragging(info.point)}
            onDragEnd={(_event, info) => afterDragging(info.point)}
            style={{ scale }}
            className="group/drag z-10 flex flex-col items-center gap-1 self-start p-2 outline-hidden"
        >
            <div className="rounded-md p-1.5 group-focus/drag:bg-tertiary group-focus/drag:ring-[0.5px] group-focus/drag:ring-black/5 group-focus/drag:ring-inset">
                <FileIcon type={fileIconType || type} variant={theme} className="pointer-events-none size-10" />
            </div>
            <p className="line-clamp-2 block max-w-50 rounded text-center text-sm font-medium text-ellipsis text-primary">
                <span className="rounded box-decoration-clone px-[3.5px] py-[0.5px] group-focus/drag:bg-brand-700 group-focus/drag:text-white group-focus/drag:ring-[0.5px] group-focus/drag:ring-black/10 group-focus/drag:ring-inset">
                    {name}
                </span>
            </p>
        </motion.div>
    );
}
