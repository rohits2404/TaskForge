export function greetingFor(date: Date, timeZone?: string) {
    const hour = timeZone
        ? Number(
              new Intl.DateTimeFormat("en-US", {
                  hour: "numeric",
                  hourCycle: "h23",
                  timeZone,
              }).format(date),
          )
        : date.getHours();

    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    if (hour >= 17 && hour < 21) return "Good Evening";
    return "Good Night";
}

export function formatLongDate(date: Date) {
    return new Intl.DateTimeFormat("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
    }).format(date);
}

export function formatShortDate(date: Date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
    }).format(date);
}

export function timeAgo(date: Date) {
    const minutes = Math.floor((Date.now() - date.getTime()) / 60000);
    if (minutes < 1) {
        return "Just Now";
    }
    if (minutes < 60) {
        return `${minutes} Min Ago`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
        return hours === 1 ? "1 Hour Ago" : `${hours} Hours Ago`;
    }
    const days = Math.floor(hours / 24);
    if (days === 1) {
        return "Yesterday";
    }
    return formatShortDate(date);
}

export function formatDate(date: Date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    }).format(date);
}

export function formatDateTime(date: Date) {
    return new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).format(date);
}

export function formatUsd(cents: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(cents / 100);
}

export function daysUntil(date: Date) {
    return Math.ceil((date.getTime() - Date.now()) / 86400000);
}
