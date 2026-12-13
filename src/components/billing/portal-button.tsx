import { openCustomerPortal } from "@/lib/actions/billing";
import { Button } from "../ui/button";

type PortalButtonProps = {
    orgSlug: string;
    className?: string;
    children: React.ReactNode;
};

export function PortalButton({
    orgSlug,
    className,
    children,
}: PortalButtonProps) {
    return (
        <form action={openCustomerPortal.bind(null, orgSlug)}>
            <Button type="submit" variant="outline" className={className}>
                {children}
            </Button>
        </form>
    );
}
