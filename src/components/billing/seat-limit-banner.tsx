import { TriangleAlertIcon } from "lucide-react";

type SeatLimitBannerProps = {
    children: React.ReactNode;
    action?: React.ReactNode;
};

export function SeatLimitBanner({ children, action }: SeatLimitBannerProps) {
    return (
        <div className="flex items-center gap-2.5 rounded-lg border border-warning-border bg-warning-soft py-2.5 pr-3 pl-3.5 leading-normal text-warning-text">
            <TriangleAlertIcon className="size-4 shrink-0" />
            <div className="min-w-0 flex-1">{children}</div>
            {action}
        </div>
    );
}
