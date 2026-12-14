import { useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { ApiError } from "../../api/client";
import { productsApi } from "../../api/productsApi";
import type { Product } from "../../types/product";
import Modal from "../common/Modal";
import { primaryButton, secondaryButton } from "../common/buttonStyles";

type FieldName = "name" | "price" | "quantity" | "threshold";
type Values = Record<FieldName, string>;
type FieldErrors = Partial<Record<FieldName, string>>;

const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary-600 focus:outline-none focus:ring-4 focus:ring-primary-600/10 disabled:bg-gray-50";

// Same rules as the API, so the user sees the problem before sending the request.
function validate(values: Values): FieldErrors {
    const errors: FieldErrors = {};

    const name = values.name.trim();
    if (name.length < 2) errors.name = "Name must be at least 2 characters.";
    else if (name.length > 150) errors.name = "Name must not exceed 150 characters.";

    const price = values.price.trim();
    if (price === "" || !Number.isFinite(Number(price)) || Number(price) <= 0) {
        errors.price = "Price must be greater than zero.";
    } else if (!/^\d+(\.\d{1,2})?$/.test(price)) {
        errors.price = "Price can have at most 2 decimal places.";
    }

    if (!/^\d+$/.test(values.quantity.trim())) {
        errors.quantity = "Initial quantity must be a whole number, zero or more.";
    }

    if (!/^\d+$/.test(values.threshold.trim())) {
        errors.threshold = "Threshold must be a whole number, zero or more.";
    }

    return errors;
}

type FieldProps = {
    id: string;
    label: string;
    hint?: string;
    error?: string;
    children: ReactNode;
};

function Field({ id, label, hint, error, children }: FieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="text-sm font-medium text-gray-700">
                {label}
            </label>
            {children}
            {error ? (
                <p className="text-xs text-red-600">{error}</p>
            ) : hint ? (
                <p className="text-xs text-gray-400">{hint}</p>
            ) : null}
        </div>
    );
}

type ProductFormProps = {
    categoryId: number;
    onClose: () => void;
    onCreated: (product: Product) => void;
};

function ProductForm({ categoryId, onClose, onCreated }: ProductFormProps) {
    const [values, setValues] = useState<Values>({ name: "", price: "", quantity: "0", threshold: "0" });
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [serverErrors, setServerErrors] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const setField = (field: FieldName) => (event: ChangeEvent<HTMLInputElement>) => {
        const value = event.target.value;
        setValues((previous) => ({ ...previous, [field]: value }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting) return;

        const errors = validate(values);
        setFieldErrors(errors);
        setServerErrors([]);
        if (Object.keys(errors).length > 0) return;

        setSubmitting(true);
        try {
            const product = await productsApi.create({
                name: values.name.trim(),
                categoryId,
                price: Number(values.price),
                quantity: Number(values.quantity),
                threshold: Number(values.threshold),
            });
            onCreated(product);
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
                    className="flex gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="space-y-1">
                        {serverErrors.map((message) => (
                            <p key={message}>{message}</p>
                        ))}
                    </div>
                </div>
            )}

            <Field id="product-name" label="Product name" error={fieldErrors.name}>
                <input
                    id="product-name"
                    type="text"
                    autoFocus
                    placeholder="e.g. Orange juice 1L"
                    value={values.name}
                    onChange={setField("name")}
                    disabled={submitting}
                    aria-invalid={fieldErrors.name ? true : undefined}
                    className={inputClass}
                />
            </Field>

            <div className="grid gap-5 sm:grid-cols-3">
                <Field id="product-price" label="Price" error={fieldErrors.price}>
                    <input
                        id="product-price"
                        type="text"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={values.price}
                        onChange={setField("price")}
                        disabled={submitting}
                        aria-invalid={fieldErrors.price ? true : undefined}
                        className={inputClass}
                    />
                </Field>

                <Field id="product-quantity" label="Initial quantity" error={fieldErrors.quantity}>
                    <input
                        id="product-quantity"
                        type="text"
                        inputMode="numeric"
                        value={values.quantity}
                        onChange={setField("quantity")}
                        disabled={submitting}
                        aria-invalid={fieldErrors.quantity ? true : undefined}
                        className={inputClass}
                    />
                </Field>

                <Field
                    id="product-threshold"
                    label="Threshold"
                    hint="Low-stock alert level"
                    error={fieldErrors.threshold}
                >
                    <input
                        id="product-threshold"
                        type="text"
                        inputMode="numeric"
                        value={values.threshold}
                        onChange={setField("threshold")}
                        disabled={submitting}
                        aria-invalid={fieldErrors.threshold ? true : undefined}
                        className={inputClass}
                    />
                </Field>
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
                        "Add product"
                    )}
                </button>
            </div>
        </form>
    );
}

type ProductFormModalProps = {
    open: boolean;
    categoryId: number;
    onClose: () => void;
    onCreated: (product: Product) => void;
};

// The form is only mounted while the modal is open, so it starts empty every time.
export default function ProductFormModal({ open, categoryId, onClose, onCreated }: ProductFormModalProps) {
    return (
        <Modal open={open} title="Add product" onClose={onClose}>
            <ProductForm categoryId={categoryId} onClose={onClose} onCreated={onCreated} />
        </Modal>
    );
}