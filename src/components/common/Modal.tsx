import { useEffect, type ReactNode } from "react";
import { X, type LucideIcon } from "lucide-react";

type ModalProps = {
    open: boolean;
    title: string;
    description?: string;
    icon?: LucideIcon;
    onClose: () => void;
    children: ReactNode;
};

export default function Modal({ open, title, description, icon: Icon, onClose, children }: ModalProps) {
    useEffect(() => {
        if (!open) return;

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", onKeyDown);
        return () => document.removeEventListener("keydown", onKeyDown);
    }, [open, onClose]);

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
                className="absolute inset-0 animate-fade-in bg-slate-900/30 backdrop-blur-md motion-reduce:animate-none"
                onClick={onClose}
                aria-hidden
            />
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className="relative max-h-[90vh] w-full max-w-xl animate-modal-in overflow-y-auto rounded-3xl border border-white/70 bg-white/75 shadow-2xl shadow-gray-900/20 ring-1 ring-gray-900/5 backdrop-blur-2xl motion-reduce:animate-none"
            >
                <div className="flex items-start gap-4 px-6 pt-6">
                    {Icon && (
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-600/30">
                            <Icon className="h-5 w-5" />
                        </div>
                    )}
                    <div className="min-w-0 flex-1">
                        <h2 className="text-lg font-semibold tracking-tight text-gray-900">{title}</h2>
                        {description && <p className="mt-0.5 text-sm text-gray-500">{description}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close"
                        className="rounded-xl p-2 text-gray-400 transition-colors hover:bg-white/80 hover:text-gray-600"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
                <div className="px-6 pb-6 pt-5">{children}</div>
            </div>
        </div>
    );
}