import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    Layers,
    LoaderCircle,
    Package,
    PackagePlus,
    Pencil,
    Plus,
    Power,
    PowerOff,
    RefreshCw,
    Search,
    SearchX,
    X,
} from "lucide-react";
import { ApiError } from "../../api/client";
import { productsApi } from "../../api/productsApi";
import Can from "../../auth/Can";
import { useAuth } from "../../auth/useAuth";
import Loading from "../../components/common/Loading";
import StatusPanel from "../../components/common/StatusPanel";
import { primaryButton, secondaryButton } from "../../components/common/buttonStyles";
import { glassPanel } from "../../components/common/glassStyles";
import IncreaseStockModal from "../../components/products/IncreaseStockModal";
import ProductFormModal from "../../components/products/ProductFormModal";
import ProductStatusDialog from "../../components/products/ProductStatusDialog";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { PATHS } from "../../routes/paths";
import { PERMISSIONS } from "../../routes/permissions";
import type { Product, StockIncreaseResult } from "../../types/product";

const formatMoney = (value: number) =>
    value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

type LoadResult =
    | { key: string; products: Product[]; error: null }
    | { key: string; products: null; error: string };

type Notice = { message: string; showInactiveAction?: boolean };

function LevelBar({ product }: { product: Product }) {
    const { quantity, threshold, isActive } = product;

    const percent =
        threshold > 0
            ? Math.min(100, Math.round((quantity / (threshold * 2)) * 100))
            : quantity > 0
              ? 100
              : 0;

    const color = !isActive
        ? "bg-gray-300"
        : quantity <= 0
          ? "bg-red-400"
          : quantity < threshold
            ? "bg-amber-500"
            : "bg-emerald-500";

    return (
        <div className="h-1.5 w-20 overflow-hidden rounded-full bg-gray-200/70">
            <div
                className={`h-full rounded-full transition-all duration-500 ${color}`}
                style={{ width: `${Math.max(percent, quantity > 0 ? 6 : 0)}%` }}
            />
        </div>
    );
}

function CategoryProducts({ categoryId }: { categoryId: number }) {
    const location = useLocation();
    const categoryName = (location.state as { categoryName?: string } | null)?.categoryName;
    const { hasPermission } = useAuth();
    const canEdit = hasPermission(PERMISSIONS.productEdit);
    const canToggle = hasPermission(PERMISSIONS.productToggleActive);
    const canAdjust = hasPermission(PERMISSIONS.stockAdjust);

    const [search, setSearch] = useState("");
    const [includeInactive, setIncludeInactive] = useState(false);
    const [reloadKey, setReloadKey] = useState(0);
    const [result, setResult] = useState<LoadResult | null>(null);
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Product | null>(null);
    const [statusTarget, setStatusTarget] = useState<Product | null>(null);
    const [stockTarget, setStockTarget] = useState<Product | null>(null);
    const [notice, setNotice] = useState<Notice | null>(null);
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

    const current = result !== null && result.key === fetchKey ? result : null;
    const lastProducts = result?.products ?? null;
    const error = current?.error ?? null;
    const products = current?.products ?? lastProducts ?? [];
    const isFetching = current === null;
    const showLoading = isFetching && lastProducts === null;
    const hasSearch = appliedSearch !== "";
    const showActions = canEdit || canToggle || canAdjust;

    const closeForm = () => {
        setFormOpen(false);
        setEditing(null);
    };

    const highlight = (id: number) => {
        setHighlightId(id);
        window.setTimeout(() => setHighlightId(null), 4000);
    };

    const handleSaved = (product: Product, mode: "created" | "updated") => {
        closeForm();
        highlight(product.id);

        if (mode === "created") {
            setSearch("");
            setNotice({ message: `${product.name} was added to this category.` });
        } else if (product.categoryId !== categoryId) {
            setNotice({ message: `${product.name} was moved to another category.` });
        } else {
            setNotice({ message: `${product.name} was updated.` });
        }

        setReloadKey((key) => key + 1);
    };

    const handleStatusChanged = (product: Product) => {
        setStatusTarget(null);

        setResult((previous) => {
            if (!previous || previous.products === null) return previous;

            const updated = previous.products
                .map((item) => (item.id === product.id ? product : item))
                .filter((item) => includeInactive || item.isActive);

            return { key: previous.key, products: updated, error: null };
        });

        if (product.isActive) {
            setNotice({ message: `${product.name} is active again and can be sold.` });
            highlight(product.id);
        } else if (includeInactive) {
            setNotice({ message: `${product.name} was deactivated and can no longer be sold.` });
            highlight(product.id);
        } else {
            setNotice({
                message: `${product.name} was deactivated and can no longer be sold.`,
                showInactiveAction: true,
            });
        }
    };

    const handleStockIncreased = (stock: StockIncreaseResult) => {
        setStockTarget(null);

        setResult((previous) => {
            if (!previous || previous.products === null) return previous;

            const updated = previous.products.map((item) =>
                item.id === stock.productId ? { ...item, quantity: stock.newQuantity } : item,
            );

            return { key: previous.key, products: updated, error: null };
        });

        setNotice({
            message: `${stock.addedQuantity} added to ${stock.name}. Quantity is now ${stock.newQuantity}.`,
        });
        highlight(stock.productId);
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
            <div className={`rounded-3xl p-6 ${glassPanel}`}>
                <Link
                    to={PATHS.categories}
                    className="inline-flex items-center gap-1.5 text-sm text-gray-500 transition-colors hover:text-gray-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Categories
                </Link>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-primary-700 text-white shadow-lg shadow-primary-600/30">
                            <Layers className="h-6 w-6" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                                {categoryName ?? `Category #${categoryId}`}
                            </h1>
                            <p className="mt-0.5 text-sm text-gray-500">
                                {error || showLoading
                                    ? "Products of this category"
                                    : `${products.length} ${products.length === 1 ? "product" : "products"}${
                                          hasSearch ? ` matching "${appliedSearch}"` : ""
                                      }`}
                            </p>
                        </div>
                    </div>
                    {!error && !showLoading && addButton}
                </div>
            </div>

            {notice && (
                <div
                    role="status"
                    className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-emerald-200/80 bg-emerald-50/80 px-4 py-3 text-sm text-emerald-700 backdrop-blur"
                >
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>{notice.message}</span>
                    {notice.showInactiveAction && (
                        <button
                            type="button"
                            onClick={() => {
                                setIncludeInactive(true);
                                setNotice(null);
                            }}
                            className="font-medium underline underline-offset-2 hover:text-emerald-900"
                        >
                            Show inactive products
                        </button>
                    )}
                </div>
            )}

            <div className={`flex flex-wrap items-center justify-between gap-4 rounded-2xl p-3 ${glassPanel}`}>
                <div className="relative w-full sm:max-w-sm">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search products by name"
                        aria-label="Search products"
                        maxLength={100}
                        className="w-full rounded-xl border border-gray-200/80 bg-white/70 py-2.5 pl-10 pr-10 text-sm text-gray-900 shadow-sm placeholder:text-gray-400 focus:border-primary-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-600/10 [&::-webkit-search-cancel-button]:hidden"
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
                <div className={`rounded-3xl ${glassPanel}`}>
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
                </div>
            ) : showLoading ? (
                <div className={`rounded-3xl ${glassPanel}`}>
                    <Loading message="Loading products..." />
                </div>
            ) : products.length === 0 ? (
                <div className={`rounded-3xl ${glassPanel}`}>
                    <StatusPanel icon={emptyState.icon} title={emptyState.title} message={emptyState.message}>
                        {!hasSearch && addButton}
                    </StatusPanel>
                </div>
            ) : (
                <div
                    className={`overflow-hidden rounded-3xl transition-opacity ${glassPanel} ${
                        isFetching ? "opacity-60" : ""
                    }`}
                >
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200/50 text-sm">
                            <thead className="bg-white/40 text-left text-xs font-medium uppercase tracking-wide text-gray-500">
                                <tr>
                                    <th className="px-5 py-3.5">Product</th>
                                    <th className="px-5 py-3.5 text-right">Price</th>
                                    <th className="px-5 py-3.5 text-right">Quantity</th>
                                    <th className="px-5 py-3.5 text-right">Threshold</th>
                                    <th className="px-5 py-3.5">Status</th>
                                    {showActions && <th className="px-5 py-3.5 text-right">Actions</th>}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200/50">
                                {products.map((product) => {
                                    const isLow = product.isActive && product.quantity < product.threshold;

                                    return (
                                        <tr
                                            key={product.id}
                                            className={`transition-colors ${
                                                product.id === highlightId ? "bg-primary-50/80" : "hover:bg-white/60"
                                            }`}
                                        >
                                            <td className="px-5 py-3.5">
                                                <div className="flex items-center gap-3">
                                                    <span
                                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                                            product.isActive
                                                                ? "bg-primary-50 text-primary-600"
                                                                : "bg-gray-100 text-gray-400"
                                                        }`}
                                                    >
                                                        <Package className="h-4 w-4" />
                                                    </span>
                                                    <span
                                                        className={`font-medium ${
                                                            product.isActive ? "text-gray-900" : "text-gray-500"
                                                        }`}
                                                    >
                                                        {product.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-right tabular-nums text-gray-700">
                                                {formatMoney(product.price)}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <div className="flex flex-col items-end gap-1.5">
                                                    {isLow ? (
                                                        <span
                                                            title="Below the Threshold"
                                                            className="inline-flex items-center gap-1.5 font-medium tabular-nums text-amber-600"
                                                        >
                                                            <AlertCircle className="h-3.5 w-3.5" />
                                                            {product.quantity}
                                                        </span>
                                                    ) : (
                                                        <span className="tabular-nums text-gray-700">
                                                            {product.quantity}
                                                        </span>
                                                    )}
                                                    <LevelBar product={product} />
                                                </div>
                                            </td>
                                            <td className="px-5 py-3.5 text-right tabular-nums text-gray-500">
                                                {product.threshold}
                                            </td>
                                            <td className="px-5 py-3.5">
                                                <span
                                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
                                                        product.isActive
                                                            ? "bg-emerald-50/80 text-emerald-700 ring-emerald-600/20"
                                                            : "bg-gray-100/80 text-gray-600 ring-gray-500/20"
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-1.5 w-1.5 rounded-full ${
                                                            product.isActive ? "bg-emerald-500" : "bg-gray-400"
                                                        }`}
                                                    />
                                                    {product.isActive ? "Active" : "Inactive"}
                                                </span>
                                            </td>
                                            {showActions && (
                                                <td className="px-5 py-3.5 text-right">
                                                    <div className="inline-flex items-center gap-1">
                                                        {canAdjust && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setStockTarget(product)}
                                                                aria-label={`Add stock to ${product.name}`}
                                                                title="Add stock"
                                                                className="rounded-xl p-2 text-gray-400 transition hover:bg-white hover:text-primary-600 hover:shadow-sm"
                                                            >
                                                                <PackagePlus className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                        {canEdit && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setEditing(product)}
                                                                aria-label={`Edit ${product.name}`}
                                                                title="Edit"
                                                                className="rounded-xl p-2 text-gray-400 transition hover:bg-white hover:text-primary-600 hover:shadow-sm"
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                        {canToggle && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setStatusTarget(product)}
                                                                aria-label={`${product.isActive ? "Deactivate" : "Activate"} ${product.name}`}
                                                                title={product.isActive ? "Deactivate" : "Activate"}
                                                                className={`rounded-xl p-2 text-gray-400 transition hover:bg-white hover:shadow-sm ${
                                                                    product.isActive
                                                                        ? "hover:text-red-600"
                                                                        : "hover:text-emerald-600"
                                                                }`}
                                                            >
                                                                {product.isActive ? (
                                                                    <PowerOff className="h-4 w-4" />
                                                                ) : (
                                                                    <Power className="h-4 w-4" />
                                                                )}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <ProductFormModal
                open={formOpen || editing !== null}
                categoryId={categoryId}
                categoryName={categoryName}
                product={editing}
                onClose={closeForm}
                onSaved={handleSaved}
            />

            <ProductStatusDialog
                product={statusTarget}
                onClose={() => setStatusTarget(null)}
                onChanged={handleStatusChanged}
            />

            <IncreaseStockModal
                product={stockTarget}
                onClose={() => setStockTarget(null)}
                onIncreased={handleStockIncreased}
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

    return <CategoryProducts key={categoryId} categoryId={categoryId} />;
}