import { useState, type FormEvent } from "react";
import {
    AlertCircle,
    ArrowRight,
    BellRing,
    CheckCircle2,
    LoaderCircle,
    Minus,
    PackageX,
    PackagePlus,
    Plus,
} from "lucide-react";
import { ApiError } from "../../api/client";
import { productsApi } from "../../api/productsApi";
import type { Product, StockIncreaseResult } from "../../types/product";
import Modal from "../common/Modal";
import { primaryButton, secondaryButton } from "../common/buttonStyles";

const MAX_QUANTITY = 2147483647;
const QUICK_AMOUNTS = [1, 5, 10, 50];

const amountInputClass =
    "w-full rounded-xl border border-gray-200/80 bg-white/70 px-3 py-3 text-center text-xl font-semibold tabular-nums text-gray-900 shadow-sm backdrop-blur placeholder:text-gray-300 transition focus:border-primary-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-600/10 disabled:bg-gray-50/70";

const stepButtonClass =
    "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gray-200/80 bg-white/70 text-gray-600 shadow-sm backdrop-blur transition hover:bg-white hover:text-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/10 disabled:opacity-50";

function getLevel(quantity: number, threshold: number) {
    if (quantity <= 0) {
        return { label: "Out of stock", icon: PackageX, className: "bg-red-50/80 text-red-700 ring-red-600/20" };
    }
    if (quantity < threshold) {
        return { label: "Low stock", icon: BellRing, className: "bg-amber-50/80 text-amber-700 ring-amber-600/20" };
    }
    return { label: "In stock", icon: CheckCircle2, className: "bg-emerald-50/80 text-emerald-700 ring-emerald-600/20" };
}

function LevelBadge({ quantity, threshold }: { quantity: number; threshold: number }) {
    const level = getLevel(quantity, threshold);
    const Icon = level.icon;

    return (
        <span
            className={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${level.className}`}
        >
            <Icon className="h-3.5 w-3.5" />
            {level.label}
        </span>
    );
}

type StockFormProps = {
    product: Product;
    onClose: () => void;
    onIncreased: (result: StockIncreaseResult) => void;
};

function StockForm({ product, onClose, onIncreased }: StockFormProps) {
    const [amount, setAmount] = useState("");
    const [fieldError, setFieldError] = useState<string | null>(null);
    const [serverErrors, setServerErrors] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const trimmed = amount.trim();
    const parsed = /^\d+$/.test(trimmed) ? Number(trimmed) : null;
    const isValid = parsed !== null && parsed >= 1 && product.quantity + parsed <= MAX_QUANTITY;
    const newQuantity = isValid ? product.quantity + parsed : null;

    const setAmountValue = (value: number) => {
        setAmount(String(Math.max(1, Math.min(value, MAX_QUANTITY))));
        setFieldError(null);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting) return;

        setServerErrors([]);

        if (parsed === null) {
            setFieldError("Quantity must be a whole number.");
            return;
        }
        if (parsed < 1) {
            setFieldError("Quantity must be greater than zero.");
            return;
        }
        if (product.quantity + parsed > MAX_QUANTITY) {
            setFieldError("The resulting quantity is too large.");
            return;
        }

        setFieldError(null);
        setSubmitting(true);
        try {
            const result = await productsApi.increaseStock(product.id, parsed);
            onIncreased(result);
        } catch (error) {
            if (error instanceof ApiError) {
                const details = error.data?.errors ?? [];
                setServerErrors(details.length > 0 ? details : [error.message]);
            } else {
                setServerErrors(["Something went wrong. Please try again."]);
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {serverErrors.length > 0 && (
                <div
                    role="alert"
                    className="flex gap-3 rounded-xl border border-red-200/80 bg-red-50/80 p-3 text-sm text-red-700 backdrop-blur"
                >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="space-y-1">
                        {serverErrors.map((message) => (
                            <p key={message}>{message}</p>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                <div className="flex flex-col items-center rounded-2xl border border-white/70 bg-white/60 p-4 text-center shadow-sm backdrop-blur">
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Current</p>
                    <p className="mt-1 text-3xl font-bold tabular-nums text-gray-900">{product.quantity}</p>
                    <LevelBadge quantity={product.quantity} threshold={product.threshold} />
                </div>

                <ArrowRight className="h-5 w-5 text-gray-400" />

                <div
                    className={`flex flex-col items-center rounded-2xl border p-4 text-center shadow-sm backdrop-blur transition ${
                        newQuantity !== null
                            ? "border-primary-600/20 bg-primary-50/70"
                            : "border-dashed border-gray-300/80 bg-white/30"
                    }`}
                >
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">After</p>
                    <p
                        className={`mt-1 text-3xl font-bold tabular-nums ${
                            newQuantity !== null ? "text-primary-700" : "text-gray-300"
                        }`}
                    >
                        {newQuantity ?? "--"}
                    </p>
                    {newQuantity !== null ? (
                        <LevelBadge quantity={newQuantity} threshold={product.threshold} />
                    ) : (
                        <span className="mt-2 text-xs text-gray-400">Enter a quantity</span>
                    )}
                </div>
            </div>

            <div className="space-y-2">
                <label htmlFor="stock-amount" className="text-sm font-medium text-gray-700">
                    Quantity to add
                </label>
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        aria-label="Decrease"
                        className={stepButtonClass}
                        disabled={submitting || (parsed ?? 0) <= 1}
                        onClick={() => setAmountValue((parsed ?? 1) - 1)}
                    >
                        <Minus className="h-4 w-4" />
                    </button>
                    <input
                        id="stock-amount"
                        type="text"
                        inputMode="numeric"
                        autoFocus
                        placeholder="0"
                        value={amount}
                        onChange={(event) => {
                            setAmount(event.target.value);
                            setFieldError(null);
                        }}
                        disabled={submitting}
                        aria-invalid={fieldError ? true : undefined}
                        className={amountInputClass}
                    />
                    <button
                        type="button"
                        aria-label="Increase"
                        className={stepButtonClass}
                        disabled={submitting}
                        onClick={() => setAmountValue((parsed ?? 0) + 1)}
                    >
                        <Plus className="h-4 w-4" />
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                    {QUICK_AMOUNTS.map((value) => (
                        <button
                            key={value}
                            type="button"
                            disabled={submitting}
                            onClick={() => setAmountValue((parsed ?? 0) + value)}
                            className="rounded-full border border-gray-200/80 bg-white/70 px-3 py-1 text-xs font-medium text-gray-600 shadow-sm backdrop-blur transition hover:border-primary-600/30 hover:bg-primary-50/70 hover:text-primary-700 disabled:opacity-50"
                        >
                            +{value}
                        </button>
                    ))}
                </div>

                {fieldError && <p className="text-xs text-red-600">{fieldError}</p>}
            </div>

            <div className="flex justify-end gap-3 pt-2">
                <button type="button" className={secondaryButton} onClick={onClose} disabled={submitting}>
                    Cancel
                </button>
                <button type="submit" className={primaryButton} disabled={submitting}>
                    {submitting ? (
                        <>
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <PackagePlus className="h-4 w-4" />
                            Add stock
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}

type IncreaseStockModalProps = {
    product: Product | null;
    onClose: () => void;
    onIncreased: (result: StockIncreaseResult) => void;
};

export default function IncreaseStockModal({ product, onClose, onIncreased }: IncreaseStockModalProps) {
    return (
        <Modal
            open={product !== null}
            title="Add stock"
            description={product?.name}
            icon={PackagePlus}
            onClose={onClose}
        >
            {product && (
                <StockForm key={product.id} product={product} onClose={onClose} onIncreased={onIncreased} />
            )}
        </Modal>
    );
}