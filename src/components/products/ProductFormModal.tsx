import { useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import {
    AlertCircle,
    Banknote,
    BellRing,
    Boxes,
    Check,
    ChevronDown,
    Info,
    Layers,
    LoaderCircle,
    Package,
    Pencil,
    type LucideIcon,
} from "lucide-react";
import { ApiError } from "../../api/client";
import { categoryLookupApi } from "../../api/categoryLookupApi";
import { productsApi } from "../../api/productsApi";
import type { CategoryOption, Product } from "../../types/product";
import Modal from "../common/Modal";
import { primaryButton, secondaryButton } from "../common/buttonStyles";
import { glassInput } from "../common/glassStyles";

type FieldName = "name" | "categoryId" | "price" | "quantity" | "threshold";
type Values = Record<FieldName, string>;
type FieldErrors = Partial<Record<FieldName, string>>;

type CategoriesState =
    | { status: "loading" }
    | { status: "ready"; options: CategoryOption[] }
    | { status: "unavailable" };

// Same rules as the API, so the user sees the problem before sending the request.
function validate(values: Values, isEdit: boolean, needsCategory: boolean): FieldErrors {
    const errors: FieldErrors = {};

    const name = values.name.trim();
    if (name.length < 2) errors.name = "Name must be at least 2 characters.";
    else if (name.length > 150) errors.name = "Name must not exceed 150 characters.";

    if (needsCategory && !/^[1-9]\d*$/.test(values.categoryId)) {
        errors.categoryId = "Choose a category.";
    }

    const price = values.price.trim();
    if (price === "" || !Number.isFinite(Number(price)) || Number(price) <= 0) {
        errors.price = "Price must be greater than zero.";
    } else if (!/^\d+(\.\d{1,2})?$/.test(price)) {
        errors.price = "Price can have at most 2 decimal places.";
    }

    if (!isEdit && !/^\d+$/.test(values.quantity.trim())) {
        errors.quantity = "Initial quantity must be a whole number, zero or more.";
    }

    if (!/^\d+$/.test(values.threshold.trim())) {
        errors.threshold = "Threshold must be a whole number, zero or more.";
    }

    return errors;
}

// Makes sure the current category of the product is in the list, even if it was deactivated.
function withCurrentCategory(
    options: CategoryOption[],
    currentId: number,
    currentName?: string,
): CategoryOption[] {
    const list = options.some((option) => option.id === currentId)
        ? options
        : [...options, { id: currentId, name: currentName ?? `Category #${currentId}` }];

    return [...list].sort((a, b) => a.name.localeCompare(b.name));
}

type FieldProps = {
    id: string;
    label: string;
    icon: LucideIcon;
    hint?: string;
    error?: string;
    trailing?: ReactNode;
    children: ReactNode;
};

function Field({ id, label, icon: Icon, hint, error, trailing, children }: FieldProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="text-sm font-medium text-gray-700">
                {label}
            </label>
            <div className="relative">
                <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                {children}
                {trailing}
            </div>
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
    categoryName?: string;
    product: Product | null;
    onClose: () => void;
    onSaved: (product: Product, mode: "created" | "updated") => void;
};

function ProductForm({ categoryId, categoryName, product, onClose, onSaved }: ProductFormProps) {
    const isEdit = product !== null;

    const [values, setValues] = useState<Values>(() =>
        product
            ? {
                  name: product.name,
                  categoryId: String(product.categoryId),
                  price: String(product.price),
                  quantity: String(product.quantity),
                  threshold: String(product.threshold),
              }
            : { name: "", categoryId: String(categoryId), price: "", quantity: "0", threshold: "0" },
    );
    const [categories, setCategories] = useState<CategoriesState>({ status: "loading" });
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
    const [serverErrors, setServerErrors] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!isEdit) return;

        let active = true;

        categoryLookupApi
            .listActive()
            .then((options) => {
                if (active) setCategories({ status: "ready", options });
            })
            .catch(() => {
                if (active) setCategories({ status: "unavailable" });
            });

        return () => {
            active = false;
        };
    }, [isEdit]);

    const setField = (field: FieldName) => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const value = event.target.value;
        setValues((previous) => ({ ...previous, [field]: value }));
    };

    const needsCategory = isEdit && categories.status === "ready";

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting) return;

        const errors = validate(values, isEdit, needsCategory);
        setFieldErrors(errors);
        setServerErrors([]);
        if (Object.keys(errors).length > 0) return;

        const payload = {
            name: values.name.trim(),
            categoryId: Number(values.categoryId),
            price: Number(values.price),
            threshold: Number(values.threshold),
        };

        setSubmitting(true);
        try {
            if (product) {
                const updated = await productsApi.update(product.id, payload);
                onSaved(updated, "updated");
            } else {
                const created = await productsApi.create({ ...payload, quantity: Number(values.quantity) });
                onSaved(created, "created");
            }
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

    const categoryOptions =
        product && categories.status === "ready"
            ? withCurrentCategory(categories.options, product.categoryId, categoryName)
            : [];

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

            <Field id="product-name" label="Product name" icon={Package} error={fieldErrors.name}>
                <input
                    id="product-name"
                    type="text"
                    autoFocus
                    placeholder="e.g. Orange juice 1L"
                    value={values.name}
                    onChange={setField("name")}
                    disabled={submitting}
                    aria-invalid={fieldErrors.name ? true : undefined}
                    className={glassInput}
                />
            </Field>

            {isEdit && categories.status === "ready" && (
                <Field
                    id="product-category"
                    label="Category"
                    icon={Layers}
                    error={fieldErrors.categoryId}
                    trailing={
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    }
                >
                    <select
                        id="product-category"
                        value={values.categoryId}
                        onChange={setField("categoryId")}
                        disabled={submitting}
                        aria-invalid={fieldErrors.categoryId ? true : undefined}
                        className={`${glassInput} appearance-none pr-10`}
                    >
                        {categoryOptions.map((option) => (
                            <option key={option.id} value={option.id}>
                                {option.name}
                            </option>
                        ))}
                    </select>
                </Field>
            )}

            {isEdit && categories.status !== "ready" && (
                <Field
                    id="product-category-readonly"
                    label="Category"
                    icon={Layers}
                    hint={categories.status === "loading" ? "Loading categories..." : "The category cannot be changed right now."}
                >
                    <input
                        id="product-category-readonly"
                        type="text"
                        readOnly
                        value={categoryName ?? `Category #${values.categoryId}`}
                        className={`${glassInput} cursor-not-allowed text-gray-500`}
                    />
                </Field>
            )}

            <div className={`grid gap-5 ${isEdit ? "sm:grid-cols-2" : "sm:grid-cols-3"}`}>
                <Field id="product-price" label="Price" icon={Banknote} error={fieldErrors.price}>
                    <input
                        id="product-price"
                        type="text"
                        inputMode="decimal"
                        placeholder="0.00"
                        value={values.price}
                        onChange={setField("price")}
                        disabled={submitting}
                        aria-invalid={fieldErrors.price ? true : undefined}
                        className={glassInput}
                    />
                </Field>

                {!isEdit && (
                    <Field id="product-quantity" label="Initial quantity" icon={Boxes} error={fieldErrors.quantity}>
                        <input
                            id="product-quantity"
                            type="text"
                            inputMode="numeric"
                            value={values.quantity}
                            onChange={setField("quantity")}
                            disabled={submitting}
                            aria-invalid={fieldErrors.quantity ? true : undefined}
                            className={glassInput}
                        />
                    </Field>
                )}

                <Field
                    id="product-threshold"
                    label="Threshold"
                    icon={BellRing}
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
                        className={glassInput}
                    />
                </Field>
            </div>

            {product && (
                <div className="flex items-start gap-3 rounded-xl border border-primary-600/10 bg-primary-50/60 p-3 text-sm text-gray-600 backdrop-blur">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" />
                    <p>
                        Current quantity is{" "}
                        <span className="font-semibold text-gray-900">{product.quantity}</span>. It cannot be
                        changed here; use Increase Stock instead.
                    </p>
                </div>
            )}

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
                            <Check className="h-4 w-4" />
                            {isEdit ? "Save changes" : "Add product"}
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}

type ProductFormModalProps = {
    open: boolean;
    categoryId: number;
    categoryName?: string;
    /** When set, the form edits this product; otherwise it creates a new one. */
    product?: Product | null;
    onClose: () => void;
    onSaved: (product: Product, mode: "created" | "updated") => void;
};

export default function ProductFormModal({
    open,
    categoryId,
    categoryName,
    product = null,
    onClose,
    onSaved,
}: ProductFormModalProps) {
    const isEdit = product !== null;

    return (
        <Modal
            open={open}
            title={isEdit ? "Edit product" : "Add product"}
            description={
                isEdit
                    ? "Update the name, category, price or Threshold."
                    : "Create a product with its price and minimum quantity."
            }
            icon={isEdit ? Pencil : Package}
            onClose={onClose}
        >
            <ProductForm
                key={product?.id ?? "new"}
                categoryId={categoryId}
                categoryName={categoryName}
                product={product}
                onClose={onClose}
                onSaved={onSaved}
            />
        </Modal>
    );
}