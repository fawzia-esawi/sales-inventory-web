import { LoaderCircle } from "lucide-react";

type LoadingProps = {
    message?: string;
};

export default function Loading({ message = "Loading..." }: LoadingProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 p-8">
            <LoaderCircle className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-gray-500">{message}</p>
        </div>
    );
}