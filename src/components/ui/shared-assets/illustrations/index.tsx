import type { HTMLAttributes } from "react";
import { BoxIllustration } from "./box";
import { CloudIllustration } from "./cloud";
import { CreditCardIllustration } from "./credit-card";
import { DocumentsIllustration } from "./documents";

const subjects = {
    box: BoxIllustration,
    cloud: CloudIllustration,
    documents: DocumentsIllustration,
    "credit-card": CreditCardIllustration,
};

export interface IllustrationProps extends HTMLAttributes<HTMLDivElement> {
    /** How large the illustration is drawn. Match it to the size of the empty state or panel it sits in. */
    size?: "sm" | "md" | "lg";
    /** Classes added to the drawing's `svg` element, for example to adjust its colors. */
    svgClassName?: string;
    /** Classes added to the round badge over the drawing, which holds `children` (an icon by default). */
    childrenClassName?: string;
}

/** A simple line drawing for empty states and onboarding, with a round icon badge over its lower edge. Pass `children` to change the badge icon, or `null` to leave the badge out. */
export const Illustration = ({
    type,
    ...illustrationProps
}: IllustrationProps & {
    /** The subject of the drawing. */
    type: keyof typeof subjects;
}) => {
    const Subject = subjects[type];

    return <Subject {...illustrationProps} />;
};
