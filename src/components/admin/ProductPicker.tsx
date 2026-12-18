import { useState } from "react";
import { X } from "lucide-react";
import { useAdminProducts } from "../../hook/api/useAdmin";
import { inputClass } from "./ui";

export interface PickedProduct {
    _id: string;
    name: string;
}

interface Props {
    value: PickedProduct[];
    onChange: (products: PickedProduct[]) => void;
}

// Search products and tick the ones that get the offer
const ProductPicker = ({ value, onChange }: Props) => {
    const [search, setSearch] = useState("");
    const { data: products = [] } = useAdminProducts({ search });

    const picked = new Set(value.map((p) => p._id));
    const toggle = (product: PickedProduct) =>
        onChange(picked.has(product._id) ? value.filter((p) => p._id !== product._id) : [...value, { _id: product._id, name: product.name }]);

    return (
        <div>
            {value.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                    {value.map((p) => (
                        <span key={p._id} className="flex items-center gap-1 rounded-full bg-[#F1E4DA] px-2.5 py-1 text-xs text-[#8A5A60]">
                            {p.name}
                            <button type="button" onClick={() => toggle(p)} aria-label={`Remove ${p.name}`}><X size={12} /></button>
                        </span>
                    ))}
                </div>
            )}

            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..." className={inputClass} />

            <ul className="mt-2 max-h-44 divide-y divide-[#EEE3DA] overflow-y-auto rounded-lg border border-[#DDCCC0] bg-white text-sm">
                {products.length === 0 && <li className="p-3 text-[#766D66]">No products found.</li>}
                {products.slice(0, 40).map((p) => (
                    <li key={p._id}>
                        <label className="flex cursor-pointer items-center gap-3 px-3 py-2 hover:bg-[#F5EFE8]">
                            <input type="checkbox" checked={picked.has(p._id)} onChange={() => toggle(p)} />
                            <img src={p.images?.[0]?.url} alt="" className="h-9 w-7 rounded object-cover" />
                            <span className="truncate">{p.name}</span>
                        </label>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export default ProductPicker;
