import { useState } from "react";
import { AlertCircle, Info, LoaderCircle, Power, PowerOff } from "lucide-react";
import { ApiError } from "../../api/client";
import { productsApi } from "../../api/productsApi";
import type { Product } from "../../types/product";
import Modal from "../common/Modal";
import { dangerButton, primaryButton, secondaryButton } from "../common/buttonStyles";

type StatusConfirmProps = {
    product: Product;
    onClose: () => void;
    onChanged: (product: Product) => void;
};

function StatusConfirm({ product, onClose, onChanged }: StatusConfirmProps) {
    // A product that is inactive now will be activated, and the other way around.
    const activating = !product.isActive;

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleConfirm = async () => {
        if (submitting) return;

        setSubmitting(true);
        setError(null);
        try {
            const updated = await productsApi.setStatus(product.id, activating);
            onChanged(updated);
        } catch (caught) {
            setError(caught instanceof ApiError ? caught.message : "Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="space-y-5">
            {error && (
                <div
                    role="alert"
                    className="flex gap-3 rounded-xl border border-red-200/80 bg-red-50/80 p-3 text-sm text-red-700 backdrop-blur"
                >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <p>{error}</p>
                </div>
            )}

            <div
                className={`flex items-start gap-3 rounded-xl border p-3 text-sm text-gray-600 backdrop-blur ${
                    activating
                        ? "border-emerald-600/10 bg-emerald-50/60"
                        : "border-amber-500/20 bg-amber-50/70"
                }`}
            >
                <Info
                    className={`mt-0.5 h-4 w-4 shrink-0 ${activating ? "text-emerald-600" : "text-amber-600"}`}
                />
                <p>
                    {activating
                        ? "This product will be available for sale again."
                        : "This product will no longer be available for sale. Invoices already issued are not affected, and you can activate it again at any time."}
                </p>
            </div>

            <div className="flex justify-end gap-3 pt-1">
                <button type="button" className={secondaryButton} onClick={onClose} disabled={submitting}>
                    Cancel
                </button>
                <button
                    type="button"
                    className={activating ? primaryButton : dangerButton}
                    onClick={handleConfirm}
                    disabled={submitting}
                >
                    {submitting ? (
                        <>
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                            {activating ? "Activating..." : "Deactivating..."}
                        </>
                    ) : (
                        <>
                            {activating ? <Power className="h-4 w-4" /> : <PowerOff className="h-4 w-4" />}
                            {activating ? "Activate" : "Deactivate"}
                        </>
                    )}
                </button>
            </div>
        </div>
    );
}

type ProductStatusDialogProps = {
    /** The product to activate or deactivate; the dialog is open while it is set. */
    product: Product | null;
    onClose: () => void;
    onChanged: (product: Product) => void;
};

export default function ProductStatusDialog({ product, onClose, onChanged }: ProductStatusDialogProps) {
    const activating = product !== null && !product.isActive;

    return (
        <Modal
            open={product !== null}
            title={activating ? "Activate product" : "Deactivate product"}
            description={product?.name}
            icon={activating ? Power : PowerOff}
            onClose={onClose}
        >
            {product && (
                <StatusConfirm key={product.id} product={product} onClose={onClose} onChanged={onChanged} />
            )}
        </Modal>
    );
}