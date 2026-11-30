import { AlertCircle } from "lucide-react";

type ErrorStateProps = {
    message?: string;
};

export default function ErrorState({
                                       message = "Something went wrong.",
                                   }: ErrorStateProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 p-8">
            <AlertCircle className="h-8 w-8 text-red-500" />
            <p className="text-sm text-red-600">{message}</p>
        </div>
    );
}