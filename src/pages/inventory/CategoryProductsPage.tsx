import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, CheckCircle2, Package, Plus, RefreshCw } from "lucide-react";
import { ApiError } from "../../api/client";
import { productsApi } from "../../api/productsApi";
import Can from "../../auth/Can";
import Loading from "../../components/common/Loading";
import StatusPanel from "../../components/common/StatusPanel";
import { primaryButton, secondaryButton } from "../../components/common/buttonStyles";
import ProductFormModal from "../../components/products/ProductFormModal";
import { PATHS } from "../../routes/paths";
import { PERMISSIONS } from "../../routes/permissions";
import type { Product } from "../../types/product";

const formatMoney = (value: number) =>
    value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type LoadStatus = "loading" | "ready" | "error";

function CategoryProducts({ categoryId }: { categoryId: number }) {
    const location = useLocation();
    const categoryName = (location.state as { categoryName?: string } | null)?.categoryName;

    const [products, setProducts] = useState<Product[]>([]);
    const [status, setStatus] = useState<LoadStatus>("loading");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [formOpen, setFormOpen] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [highlightId, setHighlightId] = useState<number | null>(null);

    useEffect(() => {
        let active = true;

        productsApi
            .listByCategory(categoryId)
            .then((items) => {
                if (!active) return;
                setProducts(items);
                setStatus("ready");
            })
            .catch((error: unknown) => {
                if (!active) return;
                setErrorMessage(error instanceof ApiError ? error.message : "Something went wrong.");
                setStatus("error");
            });

        return () => {
            active = false;
        };
    }, [categoryId, reloadKey]);

    const handleCreated = (product: Product) => {
        setProducts((previous) =>
            [...previous, product].sort((a, b) => a.name.localeCompare(b.name)),
        );
        setFormOpen(false);
        setHighlightId(product.id);
        setNotice(`${product.name} was added to this category.`);
        window.setTimeout(() => setHighlightId(null), 4000);
    };

    const retry = () => {
        setStatus("loading");
        setReloadKey((key) => key + 1);
    };

    const addButton = (
        <Can anyOf={[PERMISSIONS.productCreate]}>
            <button type="button" className={primaryButton} onClick={() => setFormOpen(true)}>
                <Plus className="h-4 w-4" />
                Add product
            </button>
        </Can>
    );

    return (
        <div className="space-y-6">
            <div>
                <Link
                    to={PATHS.categories}
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Categories
                </Link>

                <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                            {categoryName ?? `Category #${categoryId}`}
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            {status === "ready"
                                ? `${products.length} ${products.length === 1 ? "product" : "products"}`
                                : "Products of this category"}
                        </p>
                    </div>
                    {status === "ready" && addButton}
                </div>
            </div>

            {notice && (
                <div
                    role="status"
                    className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
                >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {notice}
                </div>
            )}

            {status === "loading" && <Loading message="Loading products..." />}

            {status === "error" && (
                <StatusPanel
                    tone="danger"
                    icon={AlertCircle}
                    title="We couldn't load the products"
                    message={errorMessage ?? "Something went wrong. Please try again."}
                >
                    <button type="button" className={secondaryButton} onClick={retry}>
                        <RefreshCw className="h-4 w-4" />
                        Try again
                    </button>
                </StatusPanel>
            )}

            {status === "ready" && products.length === 0 && (
                <StatusPanel
                    icon={Package}
                    title="No products yet"
                    message="This category has no products. Add the first one to start selling it."
                >
                    {addButton}
                </StatusPanel>
            )}

            {status === "ready" && products.length > 0 && (
                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100 text-sm">
                            <thead className="bg-gray-50/70 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-3">Product</th>
                                    <th className="px-5 py-3 text-right">Price</th>
                                    <th className="px-5 py-3 text-right">Quantity</th>
                                    <th className="px-5 py-3 text-right">Threshold</th>
                                    <th className="px-5 py-3">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {products.map((product) => (
                                    <tr
                                        key={product.id}
                                        className={`transition-colors ${
                                            product.id === highlightId ? "bg-primary-50" : "hover:bg-gray-50/60"
                                        }`}
                                    >
                                        <td className="px-5 py-3.5 font-medium text-gray-900">{product.name}</td>
                                        <td className="px-5 py-3.5 text-right tabular-nums text-gray-700">
                                            {formatMoney(product.price)}
                                        </td>
                                        <td className="px-5 py-3.5 text-right tabular-nums text-gray-700">
                                            {product.quantity}
                                        </td>
                                        <td className="px-5 py-3.5 text-right tabular-nums text-gray-500">
                                            {product.threshold}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                                                    product.isActive
                                                        ? "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                                                        : "bg-gray-100 text-gray-600 ring-gray-500/20"
                                                }`}
                                            >
                                                {product.isActive ? "Active" : "Inactive"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <ProductFormModal
                open={formOpen}
                categoryId={categoryId}
                onClose={() => setFormOpen(false)}
                onCreated={handleCreated}
            />
        </div>
    );
}

export default function CategoryProductsPage() {
    const { id } = useParams();
    const categoryId = Number(id);

    if (!Number.isInteger(categoryId) || categoryId <= 0) {
        return (
            <StatusPanel
                tone="warning"
                icon={AlertCircle}
                title="Invalid category"
                message="The category in the address is not valid."
            >
                <Link to={PATHS.categories} className={primaryButton}>
                    Back to categories
                </Link>
            </StatusPanel>
        );
    }

    // The key resets the page state when the user moves to another category.
    return <CategoryProducts key={categoryId} categoryId={categoryId} />;
}