/**
 * Turns a person's name into the letters shown in an avatar.
 *
 * The first letter of the first word is always used. When there is a second word,
 * its first letter is added, so "Dana Whitfield" gives "DW" and "Dana" gives "D".
 * Words after the second are ignored.
 *
 * @param name - The name to shorten.
 * @returns One or two letters, or an empty string for an empty name.
 */
export const getInitials = (name: string) =>
    name
        .split(" ")
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("");
