export function checkPermissions(
    hasPermission: (code: string) => boolean,
    anyOf?: readonly string[],
    allOf?: readonly string[],
): boolean {
    const passesAny = !anyOf || anyOf.length === 0 || anyOf.some((code) => hasPermission(code));
    const passesAll = !allOf || allOf.every((code) => hasPermission(code));
    return passesAny && passesAll;
}