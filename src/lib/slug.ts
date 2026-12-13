export function slugify(value: string) {
    return value
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

export function taskPrefixFor(name: string) {
    const words = slugify(name)
        .split("-")
        .filter((word) => word !== "");
    const initials = words.map((word) => word.charAt(0)).join("");
    return (initials.length >= 2 ? initials : slugify(name).slice(0, 2))
        .slice(0, 3)
        .toUpperCase();
}
