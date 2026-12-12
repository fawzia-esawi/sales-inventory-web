import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

type Tone = "primary" | "danger" | "warning";

const TONES: Record<Tone, string> = {
    primary: "bg-primary-50 text-primary-600",
    danger: "bg-red-50 text-red-600",
    warning: "bg-amber-50 text-amber-600",
};

type StatusPanelProps = {
    icon: LucideIcon;
    tone?: Tone;
    title: string;
    message: string;
    children?: ReactNode;
    fullScreen?: boolean;
};

export default function StatusPanel({
    icon: Icon,
    tone = "primary",
    title,
    message,
    children,
    fullScreen = false,
}: StatusPanelProps) {
    const content = (
        <div className="mx-auto flex max-w-md flex-col items-center px-6 py-16 text-center">
            <div className={`mb-6 flex h-16 w-16 items-center justify-center rounded-2xl ${TONES[tone]}`}>
                <Icon className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-gray-500">{message}</p>
            {children && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{children}</div>
            )}
        </div>
    );

    if (!fullScreen) return content;

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-primary-50 via-white to-gray-50">
            {content}
        </div>
    );
}