import type { CSSProperties, ComponentProps, ComponentPropsWithRef, ReactNode } from "react";
import { Children, createContext, isValidElement, useContext } from "react";
import { FeaturedIcon as BaseFeaturedIcon } from "@/components/ui/foundations/featured-icon/featured-icon";
import { FileIcon, Search } from "@/components/ui/icons";
import type { BackgroundPatternProps } from "@/components/ui/shared-assets/background-patterns";
import { BackgroundPattern } from "@/components/ui/shared-assets/background-patterns";
import { Illustration as BaseIllustration } from "@/components/ui/shared-assets/illustrations";
import { cx } from "@/utils/cx";

type EmptyStateSize = "sm" | "md" | "lg";

interface RootContextProps {
    /** The scale of the whole empty state: icon or illustration, title and description text, avatar decorations and the gaps between sections. Every part reads it from the root. */
    size?: EmptyStateSize;
}

const SizeContext = createContext<EmptyStateSize>("lg");
const useSize = () => useContext(SizeContext);

type Person = { src: string; alt?: string };

/** A CSS mask that fades content out from the middle towards the edges. */
const radialFade = (solidUntil: string, clearAt: string): CSSProperties => {
    const gradient = `radial-gradient(circle, black ${solidUntil}, transparent ${clearAt})`;
    return { maskImage: gradient, WebkitMaskImage: gradient };
};

/** A thin dark edge inside a photo plus a light sheen along its top and bottom. */
const photoEdge =
    "relative overflow-hidden outline-[0.5px] -outline-offset-[0.5px] outline-black/16 before:absolute before:inset-0 before:rounded-[inherit] before:border before:border-white/32 before:mask-[linear-gradient(to_bottom,black_0%,transparent_25%,transparent_75%,black_100%)]";

interface RootProps extends ComponentPropsWithRef<"div">, RootContextProps {}

const Root = ({ size = "lg", className, ...divProps }: RootProps) => (
    <SizeContext.Provider value={size}>
        <div {...divProps} className={cx("mx-auto flex w-full max-w-lg flex-col items-center justify-center", className)} />
    </SizeContext.Provider>
);

const FeaturedIcon = ({ color = "gray", variant = "modern", icon = Search, size, ...iconProps }: ComponentPropsWithRef<typeof BaseFeaturedIcon>) => {
    const rootSize = useSize();
    const fallbackSize = rootSize === "lg" ? "xl" : "lg";

    return <BaseFeaturedIcon {...iconProps} color={color} variant={variant} icon={icon} size={size || fallbackSize} />;
};

const Illustration = ({ type = "cloud", color = "gray", size = "lg", className, ...artProps }: ComponentPropsWithRef<typeof BaseIllustration>) => {
    const rootSize = useSize();

    return <BaseIllustration role="img" {...artProps} type={type} color={color} size={rootSize === "lg" ? size : rootSize} className={cx("z-10", className)} />;
};

interface FileTypeIconProps extends ComponentPropsWithRef<"div"> {
    /** The kind of file to draw, passed to `FileIcon`. */
    type?: ComponentProps<typeof FileIcon>["type"];
    /** The drawing style of the file icon, passed to `FileIcon` as `variant`. */
    theme?: ComponentProps<typeof FileIcon>["variant"];
}

const FileTypeIcon = ({ type = "folder", theme = "solid", className, ...divProps }: FileTypeIconProps) => (
    <div {...divProps} className={cx("relative z-10 flex rounded-full bg-linear-to-b from-neutral-50 to-neutral-200 p-8", className)}>
        <FileIcon type={type} variant={theme} className="size-10 drop-shadow-sm" />
    </div>
);

interface HeaderProps extends ComponentPropsWithRef<"div"> {
    /** The decorative pattern drawn behind the icon or illustration and centered on it. Use `"none"` for no pattern. */
    pattern?: "none" | BackgroundPatternProps["pattern"];
    /** How far the pattern reaches behind the header. */
    patternSize?: "sm" | "md" | "lg";
}

const Header = ({ pattern = "circle", patternSize = "md", className, children, ...headerProps }: HeaderProps) => {
    const size = useSize();
    const holdsIllustration = Children.toArray(children).some((child) => isValidElement(child) && child.type === Illustration);

    let gapBelow = size === "sm" ? "mb-4" : "mb-5";
    if (holdsIllustration && size === "lg") gapBelow = "mb-6!";

    return (
        <header {...headerProps} className={cx("relative", gapBelow, className)}>
            {pattern !== "none" && (
                <BackgroundPattern size={patternSize} pattern={pattern} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            )}
            {children}
        </header>
    );
};

const Content = ({ className, ...mainProps }: ComponentPropsWithRef<"div">) => {
    const size = useSize();

    return (
        <main
            {...mainProps}
            className={cx("z-10 flex w-full max-w-88 flex-col items-center justify-center", size === "sm" ? "mb-6 gap-1" : "mb-8 gap-2", className)}
        />
    );
};

const Footer = ({ className, ...footerProps }: ComponentPropsWithRef<"div">) => <footer {...footerProps} className={cx("z-10 flex gap-3", className)} />;

const TITLE_TEXT = { sm: "text-md", md: "text-lg", lg: "text-xl" };

const Title = ({ className, ...headingProps }: ComponentPropsWithRef<"h1">) => {
    const size = useSize();

    return <h1 {...headingProps} className={cx("font-semibold text-primary", TITLE_TEXT[size], className)} />;
};

const Description = ({ className, ...textProps }: ComponentPropsWithRef<"p">) => {
    const size = useSize();

    return <p {...textProps} className={cx("text-center text-tertiary", size === "lg" ? "text-md" : "text-sm", className)} />;
};

interface AvatarRadiusProps extends ComponentPropsWithRef<"div"> {
    /** Photos placed on the rings drawn behind the empty state. Each takes the next fixed spot; up to nine are shown and the rest are left out. */
    avatars?: Array<{ src: string; alt?: string }>;
}

/** Radius in pixels of each ring, from the middle outwards. */
const RINGS = [48, 80, 112, 144, 176];

/** Where each photo goes: [ring radius, degrees clockwise from the top, size]. Photos on outer rings are smaller. */
const RING_SPOTS: Array<[radius: number, degrees: number, size: string]> = [
    [80, 330, "size-8"],
    [80, 56, "size-8"],
    [144, 82, "size-7"],
    [144, 299, "size-7"],
    [144, 241, "size-7"],
    [176, 64, "size-6"],
    [176, 270, "size-6"],
    [144, 112, "size-7"],
    [80, 249, "size-8"],
];

const AvatarRadius = ({ avatars = [], className, style, ...divProps }: AvatarRadiusProps) => (
    <div
        aria-hidden="true"
        {...divProps}
        className={cx("pointer-events-none absolute top-1/2 left-1/2 size-120 -translate-x-1/2 -translate-y-1/2", className)}
        style={{ ...radialFade("10%", "70%"), ...style }}
    >
        {RINGS.map((radius) => (
            <div
                key={radius}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-secondary"
                style={{ width: radius * 2, height: radius * 2 }}
            />
        ))}

        {RING_SPOTS.slice(0, avatars.length).map(([radius, degrees, spotSize], position) => {
            const turn = (degrees * Math.PI) / 180;
            const offsetX = Math.sin(turn) * radius;
            const offsetY = -Math.cos(turn) * radius;

            return (
                <div
                    key={position}
                    className={cx("absolute top-1/2 left-1/2 rounded-full bg-primary p-px shadow-xs ring-[0.5px] ring-black/10", spotSize)}
                    style={{ transform: `translate(calc(-50% + ${offsetX}px), calc(-50% + ${offsetY}px))` }}
                >
                    <img
                        src={avatars[position].src}
                        alt=""
                        className="size-full rounded-full object-cover outline-[0.5px] -outline-offset-[0.5px] outline-black/16"
                    />
                </div>
            );
        })}
    </div>
);

interface AvatarRowProps extends ComponentPropsWithRef<"div"> {
    /** Photos lined up on both sides of the children, getting larger towards the middle. The first ones fill the left side and the next ones the right: four a side at size `sm`, three otherwise. The rest are left out. */
    avatars?: Array<{ src: string; alt?: string }>;
    /** What sits between the two groups of photos, usually the featured icon or illustration. */
    children?: ReactNode;
}

/** Photo sizes for one side of the row, from the outer edge towards the middle. */
const ROW_STEPS: Record<EmptyStateSize, string[]> = {
    sm: ["size-8 rounded-md", "size-9 rounded-[7px]", "size-10 rounded-lg", "size-11 rounded-[9px]"],
    md: ["size-10 rounded-lg", "size-11 rounded-[9px]", "size-12 rounded-[10px]"],
    lg: ["size-10 rounded-lg", "size-11 rounded-[9px]", "size-12 rounded-[10px]"],
};

const ROW_GAP = { sm: "gap-4", md: "gap-5", lg: "gap-6" };

const AvatarRow = ({ avatars = [], children, className, style, ...divProps }: AvatarRowProps) => {
    const size = useSize();
    const steps = ROW_STEPS[size];
    const perSide = steps.length;

    const side = (people: Person[], stepClasses: string[]) => (
        <div className={cx("flex items-center", size === "sm" ? "gap-3" : "gap-4")}>
            {people.map((person, position) => (
                <div key={position} className={cx("shrink-0", photoEdge, stepClasses[position])}>
                    <img src={person.src} alt={person.alt || ""} className="size-full object-cover" />
                </div>
            ))}
        </div>
    );

    return (
        <div
            aria-hidden="true"
            {...divProps}
            className={cx("-m-1 flex items-center justify-center p-1", ROW_GAP[size], className)}
            style={{ ...radialFade("5%", "105%"), ...style }}
        >
            {side(avatars.slice(0, perSide), steps)}
            {children}
            {side(avatars.slice(perSide, perSide * 2), [...steps].reverse())}
        </div>
    );
};

interface AvatarGridProps extends ComponentPropsWithRef<"div"> {
    /** Photos shown in two rows that drift slowly in opposite directions behind the empty state. The first half fills the top row and the rest the bottom row; each row repeats so the loop has no seam. */
    avatars?: Array<{ src: string; alt?: string }>;
}

const GRID_SCALE = {
    sm: { tile: "size-8 rounded-md", photo: "rounded-[5px]", track: "gap-2 pl-2", rows: "gap-2" },
    md: { tile: "size-10 rounded-lg", photo: "rounded-[7px]", track: "gap-3 pl-3", rows: "gap-3" },
    lg: { tile: "size-12 rounded-[10px]", photo: "rounded-[9px]", track: "gap-3 pl-3", rows: "gap-3" },
};

const drift = "flex w-auto max-w-none shrink-0 animate-marquee [animation-duration:240s] motion-reduce:animate-none";
const driftBack = "[animation-delay:-120s] direction-reverse motion-reduce:-translate-x-1/2";

const AvatarGrid = ({ avatars = [], className, style, ...divProps }: AvatarGridProps) => {
    const scale = GRID_SCALE[useSize()];
    const half = Math.ceil(avatars.length / 2);

    /** One row: the given photos three times over, in two identical tracks that follow each other. */
    const band = (people: Person[], isReversed: boolean) => {
        const looped = [...people, ...people, ...people];

        return (
            <div className="flex">
                {[0, 1].map((track) => (
                    <div key={track} className={cx(drift, isReversed && driftBack, scale.track)}>
                        {looped.map((person, position) => (
                            <div key={position} className={cx("shrink-0 bg-primary p-px shadow-xs ring-[0.75px] ring-black/10", scale.tile)}>
                                <div className={cx("size-full", photoEdge, scale.photo)}>
                                    <img src={person.src} alt={person.alt || ""} className="size-full object-cover" />
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <div
            aria-hidden="true"
            {...divProps}
            className={cx("-m-1 flex max-w-lg flex-col items-center overflow-x-clip p-1", scale.rows, className)}
            style={{ ...radialFade("10%", "100%"), ...style }}
        >
            {band(avatars.slice(0, half), false)}
            {band(avatars.slice(half), true)}
        </div>
    );
};

const EmptyState = Object.assign(Root, {
    Title,
    Header,
    Footer,
    Content,
    Description,
    Illustration,
    FeaturedIcon,
    FileTypeIcon,
    AvatarRadius,
    AvatarRow,
    AvatarGrid,
});

export { EmptyState };
