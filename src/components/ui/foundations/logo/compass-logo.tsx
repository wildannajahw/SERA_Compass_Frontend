/// <reference path="../../../../assets.d.ts" />
import type { HTMLAttributes, ImgHTMLAttributes } from "react";
import { cx } from "@/utils/cx";
import logo from "./compass-logo.png";
import logoDark from "./compass-logo-dark.png";
import mark from "./compass-mark.png";

/** The full Compass logo (mark + wordmark). Size it by height (h-6, h-8); it swaps to the light wordmark in dark mode. */
export const CompassLogo = ({ className, ...props }: HTMLAttributes<HTMLSpanElement>) => (
    <span className={cx("inline-flex shrink-0", className)} {...props}>
        <img src={logo} alt="Compass" className="h-full w-auto dark:hidden" />
        <img src={logoDark} alt="Compass" className="hidden h-full w-auto dark:block" />
    </span>
);

/** The Compass mark alone, for collapsed navigation and small spaces. */
export const CompassLogoMinimal = ({ className, ...props }: ImgHTMLAttributes<HTMLImageElement>) => (
    <img src={mark} alt="Compass" className={cx("shrink-0 object-contain", className)} {...props} />
);
