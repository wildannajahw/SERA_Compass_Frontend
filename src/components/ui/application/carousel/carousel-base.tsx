import type { CSSProperties, ComponentPropsWithRef, HTMLAttributes, KeyboardEvent, ReactElement, ReactNode, Ref } from "react";
import { Fragment, cloneElement, createContext, isValidElement, useCallback, useContext, useEffect, useState } from "react";
import useEmblaCarousel, { type UseEmblaCarouselType } from "embla-carousel-react";
import { cx } from "@/utils/cx";

type EmblaRef = UseEmblaCarouselType[0];
type CarouselApi = UseEmblaCarouselType[1];
type CarouselOptions = Parameters<typeof useEmblaCarousel>[0];
type CarouselPlugin = Parameters<typeof useEmblaCarousel>[1];

type CarouselProps = {
    /** Options passed to Embla, such as `loop` or `align`. */
    opts?: CarouselOptions;
    /** Embla plugins, such as autoplay. */
    plugins?: CarouselPlugin;
    /** Whether slides move sideways or up and down. */
    orientation?: "horizontal" | "vertical";
    /** Called with the Embla API once it is ready, for controlling the carousel from outside. */
    setApi?: (api: CarouselApi) => void;
};

type CarouselContextProps = CarouselProps & {
    /** Attach to the element that clips the slides. */
    carouselRef: EmblaRef;
    /** The Embla API, or `undefined` until it is ready. */
    api: CarouselApi;
    /** Moves back one slide. */
    scrollPrev: () => void;
    /** Moves forward one slide. */
    scrollNext: () => void;
    /** True when there is a slide to go back to. */
    canScrollPrev: boolean;
    /** True when there is a slide to go forward to. */
    canScrollNext: boolean;
    /** The position of the slide in view, starting at 0. */
    selectedIndex: number;
    /** The positions the carousel can stop at, one per step. */
    scrollSnaps: number[];
};

export const CarouselContext = createContext<CarouselContextProps | null>(null);

export const useCarousel = () => {
    const carousel = useContext(CarouselContext);
    if (!carousel) {
        throw new Error("`useCarousel` and the Carousel parts must be used inside <Carousel.Root>.");
    }
    return carousel;
};

/** What the parts need to know about where the carousel is. */
type Position = { snaps: number[]; index: number; hasPrev: boolean; hasNext: boolean };

const START: Position = { snaps: [], index: 0, hasPrev: false, hasNext: false };

const readPosition = (api: NonNullable<CarouselApi>): Position => ({
    snaps: api.scrollSnapList(),
    index: api.selectedScrollSnap(),
    hasPrev: api.canScrollPrev(),
    hasNext: api.canScrollNext(),
});

type CloneableProps = HTMLAttributes<HTMLElement> & { disabled?: boolean };

/** Copies `child` with extra props, merging `style` and `className` with the child's own. */
const cloneWith = (child: ReactElement, extra: CloneableProps, style: CSSProperties | undefined, className: string | undefined) => {
    const own = child.props as HTMLAttributes<HTMLElement>;
    return cloneElement(child, {
        ...extra,
        style: { ...own.style, ...style },
        className: [className, own.className].filter(Boolean).join(" ") || undefined,
    } as HTMLAttributes<HTMLElement>);
};

const CarouselRoot = ({ orientation = "horizontal", opts, setApi, plugins, className, children, ...divProps }: ComponentPropsWithRef<"div"> & CarouselProps) => {
    const [carouselRef, api] = useEmblaCarousel({ ...opts, axis: orientation === "horizontal" ? "x" : "y" }, plugins);
    const [position, setPosition] = useState<Position>(START);

    // Take the first reading while rendering, as soon as Embla provides its API, so the parts are
    // correct on the first paint. The effect below then keeps the reading up to date.
    const [readApi, setReadApi] = useState<CarouselApi>(undefined);
    if (api !== readApi) {
        setReadApi(api);
        if (api) setPosition(readPosition(api));
    }

    // This effect is declared before the one that calls `setApi` on purpose: if the owner scrolls
    // the moment it receives the API, the listeners are already in place.
    useEffect(() => {
        if (!api) return;

        const onSelect = () => setPosition((previous) => ({ ...readPosition(api), snaps: previous.snaps }));
        const onReInit = () => setPosition(readPosition(api));

        api.on("select", onSelect);
        api.on("reInit", onReInit);
        return () => {
            api.off("select", onSelect);
            api.off("reInit", onReInit);
        };
    }, [api]);

    useEffect(() => {
        if (api && setApi) setApi(api);
    }, [api, setApi]);

    const scrollPrev = useCallback(() => api?.scrollPrev(), [api]);
    const scrollNext = useCallback(() => api?.scrollNext(), [api]);

    const onArrowKey = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

        event.preventDefault();
        if (event.key === "ArrowLeft") scrollPrev();
        else scrollNext();
    };

    return (
        <CarouselContext.Provider
            value={{
                carouselRef,
                api,
                opts,
                orientation,
                scrollPrev,
                scrollNext,
                canScrollPrev: position.hasPrev,
                canScrollNext: position.hasNext,
                selectedIndex: position.index,
                scrollSnaps: position.snaps,
            }}
        >
            <div onKeyDownCapture={onArrowKey} className={cx("relative", className)} role="region" aria-roledescription="carousel" {...divProps}>
                {children}
            </div>
        </CarouselContext.Provider>
    );
};

interface CarouselContentProps extends ComponentPropsWithRef<"div"> {
    /** Classes for the track that holds the slides, such as a gap. */
    className?: string;
    /** Clips slides outside the carousel. Set to false to let neighboring slides show. */
    overflowHidden?: boolean;
}

const CarouselContent = ({ className, overflowHidden = true, ...trackProps }: CarouselContentProps) => {
    const { carouselRef, orientation } = useCarousel();

    return (
        <div ref={carouselRef} className={cx("h-full w-full", overflowHidden && "overflow-hidden")}>
            <div className={cx("flex max-h-full", orientation !== "horizontal" && "flex-col", className)} {...trackProps} />
        </div>
    );
};

const CarouselItem = ({ className, ...slideProps }: ComponentPropsWithRef<"div">) => (
    <div role="group" aria-roledescription="slide" className={cx("min-w-0 shrink-0 grow-0 basis-full", className)} {...slideProps} />
);

interface StepRenderProps {
    isDisabled: boolean;
    onClick: () => void;
}

interface StepTriggerProps {
    /** Gives access to the `button` element. */
    ref?: Ref<HTMLButtonElement>;
    /** When true, the single child element becomes the trigger and receives its props, instead of a `button` being added. */
    asChild?: boolean;
    /** Which way the trigger moves. */
    direction: "prev" | "next";
    /** What the trigger shows. Pass a function to draw it yourself from `isDisabled` and `onClick`. */
    children: ReactNode | ((props: StepRenderProps) => ReactNode);
    /** Inline styles for the trigger. */
    style?: CSSProperties;
    /** Classes for the trigger, or a function that returns them from the disabled state. */
    className?: string | ((args: { isDisabled: boolean }) => string);
}

const StepTrigger = ({ className, children, asChild, direction, style, ...buttonProps }: StepTriggerProps) => {
    const carousel = useCarousel();

    const goesBack = direction === "prev";
    const isDisabled = goesBack ? !carousel.canScrollPrev : !carousel.canScrollNext;
    const label = goesBack ? "Previous slide" : "Next slide";
    const classes = typeof className === "function" ? className({ isDisabled }) : className;

    const step = () => {
        if (isDisabled) return;
        if (goesBack) carousel.scrollPrev();
        else carousel.scrollNext();
    };

    if (typeof children === "function") {
        return <>{children({ isDisabled, onClick: step })}</>;
    }

    if (asChild && isValidElement(children)) {
        return cloneWith(children, { onClick: step, disabled: isDisabled, "aria-label": label }, style, classes);
    }

    return (
        <button aria-label={label} disabled={isDisabled} className={classes} onClick={step} {...buttonProps}>
            {children}
        </button>
    );
};

const CarouselPrevTrigger = (props: Omit<StepTriggerProps, "direction">) => <StepTrigger {...props} direction="prev" />;

const CarouselNextTrigger = (props: Omit<StepTriggerProps, "direction">) => <StepTrigger {...props} direction="next" />;

interface CarouselIndicatorRenderProps {
    isSelected: boolean;
    onClick: () => void;
}

interface CarouselIndicatorProps {
    /** The position of the slide this indicator goes to, starting at 0. */
    index: number;
    /** When true, the single child element becomes the indicator and receives its props, instead of a `button` being added. */
    asChild?: boolean;
    /** Forces the indicator to look selected. It is always selected while its slide is in view. */
    isSelected?: boolean;
    /** What the indicator shows. Pass a function to draw it yourself from `isSelected` and `onClick`. */
    children?: ReactNode | ((props: CarouselIndicatorRenderProps) => ReactNode);
    /** Inline styles for the indicator. */
    style?: CSSProperties;
    /** Classes for the indicator, or a function that returns them from the selected state. */
    className?: string | ((args: { isSelected: boolean }) => string);
}

const CarouselIndicator = ({ index, isSelected: forceSelected = false, children, asChild, className, style }: CarouselIndicatorProps) => {
    const { api, selectedIndex } = useCarousel();

    const isSelected = forceSelected || selectedIndex === index;
    const goToSlide = () => api?.scrollTo(index);
    const classes = typeof className === "function" ? className({ isSelected }) : className;
    const a11y = {
        "aria-label": `Go to slide ${index + 1}`,
        "aria-current": isSelected ? ("true" as const) : undefined,
    };

    if (typeof children === "function") {
        return <>{children({ isSelected, onClick: goToSlide })}</>;
    }

    if (asChild && isValidElement(children)) {
        return cloneWith(children, { onClick: goToSlide, ...a11y }, style, classes);
    }

    return (
        <button className={classes} onClick={goToSlide} {...a11y}>
            {children}
        </button>
    );
};

interface CarouselIndicatorGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
    /** The indicators. Pass a function to have it called once for each stop of the carousel, with that stop's index. */
    children: ReactNode | ((props: { index: number }) => ReactNode);
    /** Classes for the group. */
    className?: string;
}

const CarouselIndicatorGroup = ({ children, ...navProps }: CarouselIndicatorGroupProps) => {
    const { scrollSnaps } = useCarousel();

    return (
        <nav {...navProps}>
            {typeof children === "function" ? scrollSnaps.map((_, index) => <Fragment key={index}>{children({ index })}</Fragment>) : children}
        </nav>
    );
};

export const Carousel = {
    Root: CarouselRoot,
    Content: CarouselContent,
    Item: CarouselItem,
    PrevTrigger: CarouselPrevTrigger,
    NextTrigger: CarouselNextTrigger,
    IndicatorGroup: CarouselIndicatorGroup,
    Indicator: CarouselIndicator,
};
