import type { ReactElement } from "react";
import facebookMark from "./social-logos/facebook.svg";
import figmaMark from "./social-logos/figma.svg";
import googleMark from "./social-logos/google.svg";

/*
 * Provider marks for SocialButton.
 *
 * Every mark but Apple's is the provider's own artwork, taken unchanged from the brand kit it
 * publishes for this use: Sign in with Google brand assets, the Facebook Brand Asset Pack, the X
 * brand toolkit, Figma's logo download and Dribbble's media kit. A mark drawn in fixed colors stays
 * a file in `social-logos/` and is shown as an image, so that nothing recolors it, which those
 * guidelines ask for. A mark its provider draws in one color is inlined as paths that follow
 * `currentColor`, so `variant="gray"` can tint it and it can go white on a brand surface.
 *
 * Apple is the neutral stand-in below: a letter in a ring, and it should stay that way. Apple does
 * publish the mark at developer.apple.com/design/resources ("Sign in with Apple Logo"), but the
 * Apple Design Resources license that comes with it licenses the artwork only for mock-ups of
 * software that runs on Apple's own operating systems, and says you may not embed it in a software
 * product, extract it, modify it or redistribute it. Compass is a web app, and a component library
 * embeds, recolors and redistributes every mark in it, so that file cannot live here. Do not wire
 * it in. For a real Sign in with Apple button on the web, put an `AppleSignInProvider` around the
 * app: `SocialButton social="apple"` then hands off to Apple's own script, and this mark is what
 * shows without one.
 *
 * Each provider also sets rules for its mark that code cannot enforce. Dribbble's media kit asks
 * that its logo not brand another application; check each provider's terms before launch.
 */

export interface SocialMarkProps {
    /** Classes for the mark. SocialButton passes its size, and its color for the marks that follow `currentColor`. */
    className?: string;
    /** Asks for the provider's full-color mark, where that provider has one. */
    colorful?: boolean;
}

/** A provider's own artwork, shown as an image so that nothing recolors it. */
const imageMark = (src: string, provider: string) => {
    const Mark = ({ className }: SocialMarkProps): ReactElement => <img src={src} alt="" aria-hidden="true" draggable={false} className={className} />;
    Mark.displayName = `${provider}Mark`;
    return Mark;
};

/** A single-color mark, drawn inline so it takes the button's text color. */
const pathMark = (viewBox: string, d: string | string[], provider: string, fillRule?: "evenodd") => {
    const paths = typeof d === "string" ? [d] : d;
    const Mark = ({ className }: SocialMarkProps): ReactElement => (
        <svg aria-hidden="true" viewBox={viewBox} fill="none" className={className}>
            {paths.map((path) => (
                <path key={path} d={path} fill="currentColor" fillRule={fillRule} clipRule={fillRule} />
            ))}
        </svg>
    );
    Mark.displayName = `${provider}Mark`;
    return Mark;
};

/** The stand-in for a provider whose own artwork Compass does not have: its initial inside a ring. */
const initialMark = (initial: string) => {
    const Mark = ({ className }: SocialMarkProps): ReactElement => (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className={className}>
            <circle cx="12" cy="12" r="10.25" stroke="currentColor" strokeWidth="1.5" />
            <text x="12" y="16.2" fill="currentColor" fontFamily="inherit" fontSize="11" fontWeight="600" textAnchor="middle">
                {initial}
            </text>
        </svg>
    );
    Mark.displayName = `InitialMark(${initial})`;
    return Mark;
};

const GoogleG = imageMark(googleMark, "Google");
const FacebookF = imageMark(facebookMark, "Facebook");
const FacebookFMono = pathMark("100 100 500 500", "M 600 350 C 600 211.929688 488.070312 100 350 100 C 211.929688 100 100 211.929688 100 350 C 100 467.246094 180.714844 565.621094 289.605469 592.636719 L 289.605469 426.394531 L 238.054688 426.394531 L 238.054688 350 L 289.605469 350 L 289.605469 317.082031 C 289.605469 231.988281 328.113281 192.550781 411.652344 192.550781 C 427.492188 192.550781 454.820312 195.652344 466 198.761719 L 466 268.015625 C 460.101562 267.394531 449.851562 267.082031 437.117188 267.082031 C 396.125 267.082031 380.285156 282.609375 380.285156 322.980469 L 380.285156 350 L 461.945312 350 L 447.917969 426.394531 L 380.285156 426.394531 L 380.285156 598.167969 C 504.074219 583.21875 600 477.816406 600 350", "FacebookMono");
const FigmaColor = imageMark(figmaMark, "Figma");
const FigmaMono = pathMark("212 340 600 600", "M354.969 546.036C324.285 526.042 304 491.426 304 452.071C304 390.176 354.176 340 416.071 340H608.085C669.98 340 720.156 390.176 720.156 452.071C720.156 491.426 699.872 526.042 669.187 546.036C699.872 566.03 720.156 600.647 720.156 640.001C720.156 701.896 669.98 752.072 608.085 752.072H606.042C576.784 752.072 550.144 740.86 530.185 722.498V826.907C530.185 889.494 478.911 940 416.579 940C354.811 940 304 889.951 304 827.929C304 788.575 324.284 753.959 354.967 733.965C324.284 713.971 304 679.355 304 640.001C304 600.647 324.285 566.03 354.969 546.036ZM530.185 640.001C530.185 681.896 564.148 715.858 606.042 715.858H608.085C649.98 715.858 683.942 681.896 683.942 640.001C683.942 598.106 649.98 564.144 608.085 564.144H606.042C564.148 564.144 530.185 598.106 530.185 640.001ZM493.971 564.144H416.071C374.176 564.144 340.214 598.106 340.214 640.001C340.214 681.811 374.039 715.72 415.816 715.858L415.935 715.858L493.971 715.858V564.144ZM416.071 752.072C415.986 752.072 415.901 752.072 415.816 752.072C374.039 752.209 340.214 786.119 340.214 827.929C340.214 869.697 374.557 903.786 416.579 903.786C459.165 903.786 493.971 869.24 493.971 826.907V752.072H416.071ZM493.971 527.928H416.071C374.176 527.928 340.214 493.966 340.214 452.071C340.214 410.176 374.176 376.214 416.071 376.214H493.971V527.928ZM608.085 527.928H530.185V376.214H608.085C649.98 376.214 683.942 410.176 683.942 452.071C683.942 493.966 649.98 527.928 608.085 527.928Z", "FigmaMono");
const XMark = pathMark("-13 0 1226 1226", "M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z", "X");
const A = initialMark("A");
const DribbbleBall = pathMark(
    "0 0 64 64",
    [
    "M0 31.9942C0 14.3331 14.3227 0 32 0C49.6786 0 64 14.346 64 32.0058C64 49.6669 49.6773 64 32 64H29.4043V63.8845C12.9519 62.5623 0 48.7824 0 31.9942ZM32.7959 58.798C47.2364 58.377 58.8087 46.5357 58.8087 32.0058C58.8087 17.2085 46.8075 5.19039 32 5.19039C17.1912 5.19039 5.19133 17.1983 5.19133 31.9942C5.19133 46.7895 17.2021 58.798 32 58.798H32.7959Z",
    "M19.0444 8.5504C18.6885 8.4384 18.3196 8.3223 17.9352 8.19192L19.6032 3.27673C19.7564 3.32872 20.0323 3.41669 20.3544 3.5194C20.9331 3.70393 21.6609 3.936 22.0944 4.09232L22.1177 4.10071L22.1408 4.10954C22.2594 4.15489 22.3865 4.20297 22.5198 4.25338C23.1913 4.50734 24.0198 4.82067 24.7117 5.14427L24.7425 5.15864L24.8796 5.22718C25.2052 5.379 25.6942 5.61206 26.1015 5.80617C26.3301 5.91515 26.533 6.01185 26.6668 6.07501L26.7287 6.10425L26.789 6.13671C26.803 6.14427 26.8195 6.15307 26.8381 6.16302C26.9784 6.23816 27.2401 6.37818 27.4912 6.53161L27.5601 6.5737L27.5796 6.58735C27.6079 6.60383 27.6467 6.62585 27.6947 6.65254C27.7366 6.67588 27.7769 6.69807 27.8172 6.72024C27.8251 6.72459 27.833 6.72895 27.8409 6.73331C27.8631 6.74553 27.8884 6.75944 27.911 6.77208L27.9126 6.77297C27.9241 6.77938 27.9535 6.79575 27.9874 6.81555C28.018 6.83317 28.0652 6.86007 28.1242 6.89377C28.3047 6.99678 28.5964 7.16324 28.8672 7.32183C29.1462 7.4852 29.572 7.73684 29.8871 7.95772C30.2247 8.16503 30.5958 8.42209 30.8429 8.59324C30.8874 8.62408 30.9279 8.65213 30.9634 8.6766C31.1534 8.79228 31.3394 8.92346 31.4688 9.01621C31.654 9.14891 31.8556 9.29924 32.0394 9.43745C32.1244 9.5013 32.202 9.55988 32.2753 9.61525C32.3729 9.68889 32.4629 9.75684 32.5526 9.82395C32.6266 9.87937 32.6883 9.92504 32.7381 9.96122C32.7627 9.9791 32.7819 9.99283 32.7963 10.003C32.8086 10.0117 32.8144 10.0156 32.8147 10.0158L32.8823 10.0609L32.9475 10.1105C35.8123 12.2928 38.3635 14.8567 40.541 17.7143L40.5431 17.7169L40.5451 17.7196C42.9523 20.8955 44.8529 24.421 46.171 28.1728C50.0981 39.1418 48.9432 51.8142 42.7709 61.8175L38.3527 59.0924C43.6719 50.4716 44.696 39.4477 41.281 29.9155L41.2782 29.9077L41.2755 29.8999C40.1378 26.6593 38.4949 23.6089 36.4095 20.8569C34.5227 18.3816 32.3193 16.1648 29.8537 14.2791C29.7172 14.1845 29.566 14.0722 29.4424 13.9797C29.3488 13.9097 29.2388 13.8267 29.1303 13.7448C29.0574 13.6898 28.9853 13.6354 28.9193 13.5858C28.7411 13.4518 28.5792 13.3313 28.4451 13.2353C28.3256 13.1497 28.2759 13.1181 28.2762 13.1176C28.2763 13.1176 28.2765 13.1176 28.2769 13.1178L28.1996 13.0744L28.1095 13.0133C27.9769 12.9233 27.8588 12.8416 27.7506 12.7667C27.513 12.6023 27.3227 12.4706 27.1296 12.356L27.0032 12.2809L26.886 12.1921C26.8933 12.1976 26.8928 12.1973 26.8825 12.1904C26.8632 12.1776 26.8098 12.1421 26.7098 12.08C26.578 11.9983 26.4164 11.9018 26.2437 11.8006C25.9987 11.6572 25.7756 11.5299 25.5991 11.4292C25.5168 11.3822 25.4446 11.341 25.3851 11.3067L25.3797 11.3036C25.3706 11.2986 25.3572 11.2911 25.337 11.28C25.3308 11.2766 25.324 11.2729 25.3168 11.2689C25.2767 11.2469 25.2232 11.2174 25.1687 11.1871C25.1049 11.1516 25.0275 11.108 24.9522 11.0639C24.911 11.0398 24.8342 10.9946 24.7482 10.9388C24.6425 10.8758 24.5291 10.8149 24.3941 10.7424C24.3921 10.7413 24.3901 10.7402 24.3881 10.7391C24.2266 10.6627 24.0256 10.5669 23.8123 10.4651C23.4109 10.2737 22.9655 10.0614 22.6564 9.91764L22.6231 9.90216L22.4834 9.83233C21.9933 9.60511 21.4065 9.38267 20.7493 9.13349C20.6064 9.07932 20.4602 9.02389 20.3109 8.96687C19.9058 8.82147 19.4851 8.68909 19.0444 8.5504ZM25.3856 11.3069C25.3884 11.3085 25.3897 11.3092 25.3897 11.3092L25.3856 11.3069ZM25.3856 11.3069C25.3884 11.3085 25.3897 11.3092 25.3897 11.3092L25.3856 11.3069Z",
    "M29.9753 20.9031C37.8095 19.4886 45.039 15.0944 49.9836 8.8396L54.0564 12.0581C48.3423 19.2864 40.0009 24.3674 30.8972 26.011L30.8966 26.0111C26.3636 26.8284 21.7063 26.856 17.1601 26.0225C12.6263 25.2144 8.25142 23.5868 4.29461 21.2106L6.96759 16.7612C10.3772 18.8087 14.1561 20.2156 18.0773 20.9137L18.0841 20.9149L18.0909 20.9162C22 21.6336 26.0293 21.6145 29.9747 20.9032",
    "M16.1061 58.3111C20.5381 35.6959 43.5855 23.2062 62.4346 28.3436L61.0692 33.3513C45.0687 28.9903 25.0407 39.714 21.2006 59.3091L16.1061 58.3111Z",
],
    "Dribbble",
    "evenodd",
);

/** Google's G. Its guidelines keep it full color everywhere, so it ignores `colorful`. */
export const GoogleLogo = (props: SocialMarkProps) => <GoogleG {...props} />;
/** Figma's mark: full color, or the mono-line mark, which takes the button's text color. */
export const FigmaLogo = ({ colorful, ...props }: SocialMarkProps) => (colorful ? <FigmaColor {...props} /> : <FigmaMono {...props} />);
/** Figma's mono-line mark, which takes the button's text color. */
export const FigmaLogoOutlined = (props: SocialMarkProps) => <FigmaMono {...props} />;
/** Facebook's f: the blue mark, or its one-color mark, which takes the button's text color. */
export const FacebookLogo = ({ colorful, ...props }: SocialMarkProps) => (colorful ? <FacebookF {...props} /> : <FacebookFMono {...props} />);
/** X's mark, which its guidelines allow in black or white, so it takes the button's text color. */
export const TwitterLogo = (props: SocialMarkProps) => <XMark {...props} />;
/** Stand-in. Apple's mark is in the Sign in with Apple kit, behind an Apple Developer account. */
export const AppleLogo = (props: SocialMarkProps) => <A {...props} />;
/** Dribbble's ball, a one-color mark, so it takes the button's text color. */
export const DribbleLogo = (props: SocialMarkProps) => <DribbbleBall {...props} />;
