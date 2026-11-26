import { type ComponentPropsWithoutRef, type ReactNode, createContext, useContext, useId } from "react";
import { Form as FormElement } from "react-aria-components";
import {
    type Control,
    type FieldPath,
    type FieldValues,
    FormProvider,
    type UseControllerProps,
    type UseControllerReturn,
    type UseFormReturn,
    useController,
    useFormContext,
} from "react-hook-form";

interface FormProps<TFieldValues extends FieldValues = FieldValues> extends ComponentPropsWithoutRef<typeof FormElement> {
    /** What react-hook-form's `useForm()` returned. */
    form: UseFormReturn<TFieldValues>;
    /** The fields and buttons of the form. */
    children: ReactNode;
}

interface FormFieldProps<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>> {
    /** Key of this field in the form values. */
    name: TName;
    /** `form.control`, as returned by `useForm()`. */
    control: Control<TFieldValues>;
    /** Validation rules, handed to react-hook-form's `useController` as they are. */
    rules?: UseControllerProps<TFieldValues, TName>["rules"];
    /** A function that receives `{ field, fieldState }` and returns the input. Spread `field` onto a Compass input and pass `fieldState.invalid` as `isInvalid`. */
    children: ReactNode | ((control: UseControllerReturn<TFieldValues, TName>) => ReactNode);
}

interface FormFieldContextValues<TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>> {
    id: string;
    name: TName;
    control?: UseControllerReturn<TFieldValues, TName>;
}

const FormFieldContext = createContext<FormFieldContextValues>({} as FormFieldContextValues);

/** For custom parts placed inside a `FormField`: the field's id, name and controller, together with its current validation state. */
export const useFormFieldContext = () => {
    const field = useContext(FormFieldContext);
    const form = useFormContext();

    if (!field) {
        throw new Error("The 'useFormContext' hook must be used within a '<FormField />'");
    }

    return { ...field, ...form.getFieldState(field.name, form.formState) };
};

/** A form driven by react-hook-form. Everything inside can reach the form through react-hook-form's context. */
export const HookForm = <TFieldValues extends FieldValues = FieldValues>({ form, ...formProps }: FormProps<TFieldValues>) => (
    <FormProvider {...form}>
        <FormElement {...formProps} />
    </FormProvider>
);

HookForm.displayName = "HookForm";

/** Connects one Compass input to a react-hook-form value. */
export const FormField = <TFieldValues extends FieldValues = FieldValues, TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>>({
    children,
    ...controllerProps
}: FormFieldProps<TFieldValues, TName>) => {
    const id = `form-item-${useId()}`;
    const controller = useController(controllerProps);

    const renderInput = () => {
        if (typeof children !== "function") return children;
        // react-hook-form decides when a field is invalid, so the input must not also block submission with native validation.
        return children({ ...controller, field: { ...controller.field, validationBehavior: "aria" } } as UseControllerReturn<TFieldValues, TName>);
    };

    return (
        <FormFieldContext.Provider value={{ id, name: controllerProps.name, control: controller as UseControllerReturn<FieldValues, TName> }}>
            {children ? renderInput() : children}
        </FormFieldContext.Provider>
    );
};

FormField.displayName = "FormField";
