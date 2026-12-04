import { Inbox } from "lucide-react";

type EmptyStateProps = {
    title?: string;
    message?: string;
};

export default function EmptyState({
                                       title = "No data found",
                                       message = "There is nothing to display yet.",
                                   }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 p-8">
            <Inbox className="h-8 w-8 text-gray-400" />

            <h3 className="font-medium text-gray-700">{title}</h3>

            <p className="text-sm text-gray-500">{message}</p>
        </div>
    );
}