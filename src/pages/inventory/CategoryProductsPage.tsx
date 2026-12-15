import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    LoaderCircle,
    Package,
    Plus,
    RefreshCw,
    Search,
    SearchX,
    X,
} from "lucide-react";
import { ApiError } from "../../api/client";
import { productsApi } from "../../api/productsApi";
import Can from "../../auth/Can";
import Loading from "../../components/common/Loading";
import StatusPanel from "../../components/common/StatusPanel";
import { primaryButton, secondaryButton } from "../../components/common/buttonStyles";
import ProductFormModal from "../../components/products/ProductFormModal";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { PATHS } from "../../routes/paths";
import { PERMISSIONS } from "../../routes/permissions";
import type { Product } from "../../types/product";

const formatMoney = (value: number) =>
    value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type LoadResult =
    | { key: string; products: Product[]; error: null }
    | { key: string; products: null; error: string };

function CategoryProducts({ categoryId }: { categoryId: number }) {
    const location = useLocation();
    const categoryName = (location.state as { categoryName?: string } | null)?.categoryName;

    const [search, setSearch] = useState("");
    const [includeInactive, setIncludeInactive] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [result, setResult] = useState<LoadResult | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [notice, setNotice] = useState<string | null>(null);
    const [highlightId, setHighlightId] = useState<number | null>(null);

    const appliedSearch = useDebouncedValue(search, 300).trim();
    const fetchKey = `${appliedSearch}|${includeInactive}|${reloadKey}`;

    useEffect(() => {
        let active = true;

        productsApi
            .list({ categoryId, search: appliedSearch, includeInactive })
            .then((items) => {
                if (active) setResult({ key: fetchKey, products: items, error: null });
            })
            .catch((error: unknown) => {
                if (!active) return;
                setResult({
                    key: fetchKey,
                    products: null,
                    error: error instanceof ApiError ? error.message : "Something went wrong.",
                });
            });

        return () => {
            active = false;
        };
    }, [categoryId, appliedSearch, includeInactive, fetchKey]);

    // The answer for the current filters, if it has arrived. Older results stay on screen meanwhile.
    const current = result !== null && result.key === fetchKey ? result : null;
    const lastProducts = result?.products ?? null;
    const error = current?.error ?? null;
    const products = current?.products ?? lastProducts ?? [];
    const isFetching = current === null;
    const showLoading = isFetching && lastProducts === null;
    const hasSearch = appliedSearch !== "";

    const handleCreated = (product: Product) => {
        setFormOpen(false);
        setSearch("");
        setHighlightId(product.id);
        setNotice(`${product.name} was added to this category.`);
        setReloadKey((key) => key + 1);
        window.setTimeout(() => setHighlightId(null), 4000);
    };

    const addButton = (
        <Can anyOf={[PERMISSIONS.productCreate]}>
            <button type="button" className={primaryButton} onClick={() => setFormOpen(true)}>
                <Plus className="h-4 w-4" />
                Add product
            </button>
        </Can>
    );

    const emptyState = hasSearch
        ? {
              icon: SearchX,
              title: "No matching products",
              message: `No products match "${appliedSearch}".`,
          }
        : !includeInactive
          ? {
                icon: Package,
                title: "No active products",
                message:
                    "This category has no active products. Turn on Include inactive to see the disabled ones, or add a new product.",
            }
          : {
                icon: Package,
                title: "No products yet",
                message: "This category has no products. Add the first one to start selling it.",
            };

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
                            {error || showLoading
                                ? "Products of this category"
                                : `${products.length} ${products.length === 1 ? "product" : "products"}${
                                      hasSearch ? ` matching "${appliedSearch}"` : ""
                                  }`}
                        </p>
                    </div>
                    {!error && !showLoading && addButton}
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

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
                <div className="relative w-full sm:max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search products by name"
                        aria-label="Search products"
                        maxLength={100}
                        className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/10 [&::-webkit-search-cancel-button]:hidden"
                    />
                    {isFetching && !showLoading ? (
                        <LoaderCircle className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary-600" />
                    ) : search ? (
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                            className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-gray-400 hover:text-gray-600"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    ) : null}
                </div>

                <button
                    type="button"
                    role="switch"
                    aria-checked={includeInactive}
                    onClick={() => setIncludeInactive((value) => !value)}
                    className="inline-flex items-center gap-3 rounded-lg px-2 py-1 text-sm text-gray-700"
                >
                    <span
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                            includeInactive ? "bg-primary-600" : "bg-gray-300"
                        }`}
                    >
                        <span
                            className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                includeInactive ? "translate-x-5" : ""
                            }`}
                        />
                    </span>
                    Include inactive
                </button>
            </div>

            {error ? (
                <StatusPanel
                    tone="danger"
                    icon={AlertCircle}
                    title="We couldn't load the products"
                    message={error}
                >
                    <button type="button" className={secondaryButton} onClick={() => setReloadKey((key) => key + 1)}>
                        <RefreshCw className="h-4 w-4" />
                        Try again
                    </button>
                </StatusPanel>
            ) : showLoading ? (
                <Loading message="Loading products..." />
            ) : products.length === 0 ? (
                <StatusPanel icon={emptyState.icon} title={emptyState.title} message={emptyState.message}>
                    {!hasSearch && addButton}
                </StatusPanel>
            ) : (
                <div
                    className={`overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-opacity ${
                        isFetching ? "opacity-60" : ""
                    }`}
                >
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
                                        <td
                                            className={`px-5 py-3.5 font-medium ${
                                                product.isActive ? "text-gray-900" : "text-gray-500"
                                            }`}
                                        >
                                            {product.name}
                                        </td>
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