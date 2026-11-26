import type { FunctionComponent } from "react";

/** An icon a badge can show: any component that takes a `className` (and, optionally, a stroke width). */
export type IconComponentType = FunctionComponent<{ className?: string; strokeWidth?: string | number }>;

/** The sizes every badge comes in. */
export type Sizes = "sm" | "md" | "lg";

/** The meanings a badge can carry, named like the other semantic colors. */
export type BadgeColors = "gray" | "brand" | "accent" | "error" | "warning" | "success";

/** Two-letter country and territory codes (ISO 3166-1 alpha-2) that `BadgeWithFlag` accepts. */
type CountryCode =
    | "AD" | "AE" | "AF" | "AG" | "AI" | "AL" | "AM" | "AO" | "AR" | "AS" | "AT" | "AU" | "AW" | "AX" | "AZ" | "BA"
    | "BB" | "BD" | "BE" | "BF" | "BG" | "BH" | "BI" | "BJ" | "BL" | "BM" | "BN" | "BO" | "BQ" | "BR" | "BS" | "BT"
    | "BW" | "BY" | "BZ" | "CA" | "CC" | "CD" | "CF" | "CH" | "CK" | "CL" | "CM" | "CN" | "CO" | "CR" | "CU" | "CW"
    | "CX" | "CY" | "CZ" | "DE" | "DJ" | "DK" | "DM" | "DO" | "DS" | "DZ" | "EC" | "EE" | "EG" | "EH" | "ER" | "ES"
    | "ET" | "FI" | "FJ" | "FK" | "FM" | "FO" | "FR" | "GA" | "GB" | "GD" | "GE" | "GG" | "GH" | "GI" | "GL" | "GM"
    | "GN" | "GQ" | "GR" | "GT" | "GU" | "GW" | "GY" | "HK" | "HN" | "HR" | "HT" | "HU" | "ID" | "IE" | "IL" | "IM"
    | "IN" | "IO" | "IQ" | "IR" | "IS" | "IT" | "JE" | "JM" | "JO" | "JP" | "KE" | "KG" | "KH" | "KI" | "KM" | "KN"
    | "KP" | "KR" | "KW" | "KY" | "KZ" | "LA" | "LB" | "LC" | "LI" | "LK" | "LR" | "LS" | "LT" | "LU" | "LV" | "LY"
    | "MA" | "MC" | "MD" | "ME" | "MG" | "MH" | "MK" | "ML" | "MM" | "MN" | "MO" | "MP" | "MQ" | "MR" | "MS" | "MT"
    | "MU" | "MV" | "MW" | "MX" | "MY" | "MZ" | "NA" | "NE" | "NF" | "NG" | "NI" | "NL" | "NO" | "NP" | "NR" | "NU"
    | "NZ" | "OM" | "PA" | "PE" | "PF" | "PG" | "PH" | "PK" | "PL" | "PM" | "PN" | "PR" | "PT" | "PW" | "PY" | "QA"
    | "RE" | "RO" | "RS" | "RU" | "RW" | "SA" | "SB" | "SC" | "SD" | "SE" | "SG" | "SH" | "SI" | "SJ" | "SK" | "SL"
    | "SM" | "SN" | "SO" | "SR" | "SS" | "ST" | "SV" | "SX" | "SY" | "SZ" | "TC" | "TD" | "TF" | "TG" | "TH" | "TJ"
    | "TK" | "TL" | "TM" | "TN" | "TO" | "TR" | "TT" | "TV" | "TZ" | "UA" | "UG" | "UM" | "US" | "UY" | "UZ" | "VA"
    | "VC" | "VE" | "VG" | "VI" | "VN" | "VU" | "WF" | "WS" | "YE" | "YT" | "ZA" | "ZM" | "ZW";

/**
 * Everything `BadgeWithFlag` accepts as `flag`: a country code, `earth` for a globe, or one of a few older
 * suffixed codes that are still accepted and show the flag of their two-letter prefix.
 */
export type FlagTypes = CountryCode | "BQ-1" | "BQ-2" | "CD-1" | "earth" | "GB-2";

/** The names of the colors a style entry defines under `styles`. */
export type ExtractColorKeys<T> = T extends { styles: infer Palette } ? keyof Palette : never;
/** The names of the entries in a style table. */
export type ExtractBadgeKeys<T> = keyof T;
/** For a style table, the colors each of its entries supports. */
export type BadgeTypeToColorMap<T> = { [Key in ExtractBadgeKeys<T>]: ExtractColorKeys<T[Key]> };
/** Every color any entry of a style table supports. */
export type BadgeTypeColors<T> = ExtractColorKeys<T[keyof T]>;

/** The internal style keys of the three badge looks. */
export const badgeTypes = {
    pillColor: "pill-color",
    badgeColor: "color",
    badgeModern: "modern",
} as const;

export type BadgeTypes = (typeof badgeTypes)[keyof typeof badgeTypes];

/** The look of a badge: `pill` has fully round ends, `rounded` is a rectangle with rounded corners, and `modern` is white with a border and a soft shadow. */
export type BadgeVariant = "pill" | "rounded" | "modern";

/** Maps each `variant` to its internal style key. */
export const variantToType = {
    pill: badgeTypes.pillColor,
    rounded: badgeTypes.badgeColor,
    modern: badgeTypes.badgeModern,
} as const satisfies Record<BadgeVariant, BadgeTypes>;
