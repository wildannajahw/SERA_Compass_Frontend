import type { SVGProps } from "react";

/*
 * Provider marks for SocialButton.
 * The real logos are trademarks of Google, Apple, Meta and the other providers, so Compass does not ship them.
 * Every export below draws a neutral stand-in: the provider's initial inside a ring. Before a product goes live,
 * swap each one for the official artwork from that provider's brand kit and keep the export names, so that
 * SocialButton needs no change.
 */
type MarkProps = SVGProps<SVGSVGElement> & {
    /** Asks for the full-color version of the mark. The stand-ins have a single color, so they ignore it. */
    colorful?: boolean;
};

/** Builds a stand-in mark that shows one letter. */
const initialMark = (initial: string) => {
    const Mark = ({ colorful: _colorful, ...svgProps }: MarkProps) => (
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" {...svgProps}>
            <circle cx="12" cy="12" r="10.25" stroke="currentColor" strokeWidth="1.5" />
            <text x="12" y="16.2" fill="currentColor" fontFamily="inherit" fontSize="11" fontWeight="600" textAnchor="middle">
                {initial}
            </text>
        </svg>
    );
    Mark.displayName = `InitialMark(${initial})`;
    return Mark;
};

const G = initialMark("G");
const UpperF = initialMark("F");
const D = initialMark("D");
const LowerF = initialMark("f");
const A = initialMark("A");
const X = initialMark("X");

export const GoogleLogo = (props: MarkProps) => <G {...props} />;
export const FigmaLogo = (props: MarkProps) => <UpperF {...props} />;
export const FigmaLogoOutlined = (props: SVGProps<SVGSVGElement>) => <UpperF {...props} />;
export const DribbleLogo = (props: MarkProps) => <D {...props} />;
export const FacebookLogo = (props: MarkProps) => <LowerF {...props} />;
export const AppleLogo = (props: SVGProps<SVGSVGElement>) => <A {...props} />;
export const TwitterLogo = (props: SVGProps<SVGSVGElement>) => <X {...props} />;
