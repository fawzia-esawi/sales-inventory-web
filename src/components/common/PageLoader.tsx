import { LoaderCircle, Store } from "lucide-react";

type PageLoaderProps = { message?: string };

export default function PageLoader({ message = "Checking your session..." }: PageLoaderProps) {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-primary-50 via-white to-gray-50">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-600 text-white shadow-lg shadow-primary-600/30">
                <Store className="h-7 w-7" />
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-500">
                <LoaderCircle className="h-4 w-4 animate-spin text-primary-600" />
                {message}
            </div>
        </div>
    );
}