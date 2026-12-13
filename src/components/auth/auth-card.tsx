import { Card } from "@/components/ui/card";

type AuthCardProps = {
    title: string;
    description: string;
    children?: React.ReactNode;
};

export function AuthCard({ title, description, children }: AuthCardProps) {
    return (
        <Card className="w-full max-w-105 gap-4 rounded-lg border border-border p-8 text-[13px] ring-0">
            <div>
                <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
                    {title}
                </h1>
                <p className="mt-0.5 text-muted-foreground">{description}</p>
            </div>
            {children}
        </Card>
    );
}
