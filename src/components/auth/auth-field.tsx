import { Input } from "../ui/input";
import { Label } from "../ui/label";

type AuthFieldProps = React.ComponentProps<"input"> & {
    id: string;
    label: string;
    labelAction?: React.ReactNode;
    errors?: string[];
};

export function AuthField({
    id,
    label,
    labelAction,
    errors,
    ...props
}: AuthFieldProps) {
    const errorId = `${id}-error`;

    return (
        <div className="flex flex-col gap-2">
            <div className="flex items-center">
                <Label
                    htmlFor={id}
                    className="grow text-[13px] text-foreground-secondary"
                >
                    {label}
                </Label>
                {labelAction}
            </div>
            <Input
                id={id}
                aria-invalid={errors ? true : undefined}
                aria-describedby={errors ? errorId : undefined}
                className="h-11 rounded-lg border-border px-3 text-sm"
                {...props}
            />
            {errors && (
                <p id={errorId} className="text-xs text-destructive-text">
                    {errors[0]}
                </p>
            )}
        </div>
    );
}
