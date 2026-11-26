import type { ComponentClass, FC, ForwardRefExoticComponent } from "react";

// The guards accept any value and narrow to components with any props. `unknown` props would
// stop callers from rendering the narrowed value, so `any` is needed in this file.
/* eslint-disable @typescript-eslint/no-explicit-any */

type AnyComponent = FC<any> | ComponentClass<any, any>;

const FORWARD_REF = Symbol.for("react.forward_ref");
const MEMO = Symbol.for("react.memo");

/** Reads React's `$$typeof` tag from wrapper objects such as the results of `forwardRef` and `memo`. */
const exoticTag = (value: any): symbol | undefined => (typeof value === "object" && value !== null ? value.$$typeof : undefined);

/** True for anything callable, which covers function components (and class constructors). */
export const isFunctionComponent = (component: any): component is FC<any> => typeof component === "function";

/** True for classes that extend `React.Component` or otherwise define `render` on their prototype. */
export const isClassComponent = (component: any): component is ComponentClass<any, any> => {
    if (typeof component !== "function" || !component.prototype) return false;
    return Boolean(component.prototype.isReactComponent || component.prototype.render);
};

/** True for the object returned by `React.forwardRef`, which is how many icon libraries ship their icons. */
export const isForwardRefComponent = (component: any): component is ForwardRefExoticComponent<any> => exoticTag(component) === FORWARD_REF;

/**
 * True when the value can be rendered as `<Value />`: a function or class component, or a
 * `forwardRef` / `memo` wrapper. Rendered elements, strings and other nodes return false.
 */
export const isReactComponent = (component: any): component is AnyComponent =>
    isFunctionComponent(component) || isForwardRefComponent(component) || exoticTag(component) === MEMO;
