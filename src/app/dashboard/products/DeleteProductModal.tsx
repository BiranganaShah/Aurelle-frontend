import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { adminService } from "../../../services/adminService";
import { dangerButtonClass, ghostButtonClass } from "../../../components/admin/ui";
import type { IAdminProduct } from "../../../types/admin";

const stockOf = (p: IAdminProduct) => (p.variants?.length ? p.variants.reduce((n, v) => n + v.stock_quantity, 0) : p.stock_quantity);

interface Props {
    products: IAdminProduct[]; // one or many
    onClose: () => void;
    onDeleted?: () => void;
}

// "Delete product?" confirmation, for one product or for the selected ones
const DeleteProductModal = ({ products, onClose, onDeleted }: Props) => {
    const qc = useQueryClient();
    const [deleting, setDeleting] = useState(false);
    const many = products.length > 1;
    const first = products[0];

    const remove = async () => {
        setDeleting(true);
        const results = await Promise.allSettled(products.map((p) => adminService.deleteProduct(p._id)));
        const failed = results.filter((r) => r.status === "rejected").length;
        const done = results.length - failed;

        ["admin", "products", "product", "reviews"].forEach((key) => qc.invalidateQueries({ queryKey: [key] }));

        if (done > 0) toast.success(done === 1 ? "Product deleted" : `${done} products deleted`);
        if (failed > 0) toast.error(`${failed} could not be deleted`);

        setDeleting(false);
        onDeleted?.();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />

            <div className="relative w-full max-w-md rounded-xl bg-[#FFFCF9] p-6 text-center shadow-2xl">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                    <Trash2 size={22} />
                </span>

                <h2 id="delete-title" className="mt-4 text-lg font-semibold">
                    {many ? `Delete ${products.length} products?` : "Delete product?"}
                </h2>
                <p className="mt-2 text-sm text-[#766D66]">
                    {many ? "These products are" : "This product is"} removed from the shop, the carts and the wishlists, and {many ? "their" : "its"} reviews are deleted. Old orders are not affected. This cannot be undone. If you may want {many ? "them" : "it"} back, hide {many ? "them" : "it"} instead.
                </p>

                <div className="mt-4 space-y-2 text-left">
                    {products.slice(0, 3).map((p) => (
                        <div key={p._id} className="flex items-center gap-3 rounded-lg border border-[#E3D5CA] bg-white p-2.5">
                            <img src={p.images?.[0]?.url} alt="" className="h-12 w-10 rounded bg-[#EADFD5] object-cover" />
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">{p.name}</p>
                                <p className="text-xs text-[#766D66]">{stockOf(p) === 0 ? "Out of stock" : `${stockOf(p)} in stock`}</p>
                            </div>
                        </div>
                    ))}
                    {products.length > 3 && <p className="text-center text-xs text-[#766D66]">and {products.length - 3} more</p>}
                </div>

                <div className="mt-6 grid grid-cols-2 gap-3">
                    <button type="button" autoFocus onClick={onClose} disabled={deleting} className={`${ghostButtonClass} !py-2.5`}>
                        Cancel
                    </button>
                    <button type="button" onClick={remove} disabled={deleting} className={`${dangerButtonClass} !py-2.5`}>
                        {deleting ? "Deleting..." : first && !many ? "Delete product" : "Delete all"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DeleteProductModal;
