import type { ComponentPropsWithRef } from "react";
import { Form as FormElement } from "react-aria-components";

type FormProps = ComponentPropsWithRef<typeof FormElement>;

/**
 * A form element that understands Compass fields: pass server errors through `validationErrors`
 * and each field shows its own message. Takes every native form attribute.
 */
export function Form(props: FormProps) {
    return <FormElement {...props} />;
}

Form.displayName = "Form";
