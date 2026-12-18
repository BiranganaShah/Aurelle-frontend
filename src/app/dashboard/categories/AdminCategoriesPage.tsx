import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useAdminCategories, useCategoryActions, useCreateCategory } from "../../../hook/api/useAdmin";
import { Card, Field, Modal, PageTitle, buttonClass, ghostButtonClass, inputClass, dangerButtonClass } from "../../../components/admin/ui";
import type { ICategory } from "../../../types/admin";

const CategoryForm = ({ category, onClose }: { category: ICategory | null; onClose: () => void }) => {
    const create = useCreateCategory();
    const { update } = useCategoryActions();
    const [name, setName] = useState(category?.name ?? "");
    const [description, setDescription] = useState(category?.description ?? "");
    const [error, setError] = useState("");
    const busy = create.isPending || update.isPending;

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) return setError("Please enter a category name.");
        setError("");
        if (category) update.mutate({ id: category._id, payload: { name: name.trim(), description: description.trim() } }, { onSuccess: onClose });
        else create.mutate({ name: name.trim(), description: description.trim() || undefined }, { onSuccess: onClose });
    };

    return (
        <Modal title={category ? "Edit category" : "Add category"} onClose={onClose}>
            <form onSubmit={submit} className="space-y-4">
                <Field label="Name"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={inputClass} autoFocus /></Field>
                <Field label="Description (optional)"><textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={300} className={inputClass} /></Field>
                {error && <p className="text-sm text-red-600">{error}</p>}
                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className={ghostButtonClass}>Cancel</button>
                    <button type="submit" disabled={busy} className={buttonClass}>{busy ? "Saving..." : "Save"}</button>
                </div>
            </form>
        </Modal>
    );
};

const AdminCategoriesPage = () => {
    const { data: categories = [], isLoading, isError } = useAdminCategories();
    const { update, remove } = useCategoryActions();
    const [form, setForm] = useState<ICategory | "new" | null>(null);
    const [deleting, setDeleting] = useState<ICategory | null>(null);

    return (
        <div>
            <PageTitle
                title="Categories"
                text="Hidden categories are not shown to customers. A category with products cannot be deleted, hide it instead."
                action={<button type="button" onClick={() => setForm("new")} className={`${buttonClass} flex items-center gap-2`}><Plus size={16} /> Add category</button>}
            />

            <Card className="overflow-hidden">
                {isLoading ? (
                    <p className="p-6 text-sm text-[#766D66]">Loading categories...</p>
                ) : isError ? (
                    <p className="p-6 text-sm text-red-600">Could not load categories.</p>
                ) : categories.length === 0 ? (
                    <p className="p-10 text-center text-sm text-[#766D66]">No categories yet. Add your first one.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[560px] text-left text-sm">
                            <thead className="border-b border-[#E3D5CA] bg-[#F5EFE8] text-xs uppercase tracking-wider text-[#766D66]">
                                <tr>
                                    <th className="px-5 py-3 font-medium">Category</th>
                                    <th className="px-3 py-3 font-medium">Products</th>
                                    <th className="px-3 py-3 font-medium">Visible</th>
                                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#EEE3DA]">
                                {categories.map((c) => (
                                    <tr key={c._id}>
                                        <td className="px-5 py-3">
                                            <p className="font-medium">{c.name}</p>
                                            {c.description && <p className="max-w-md truncate text-xs text-[#766D66]">{c.description}</p>}
                                        </td>
                                        <td className="px-3 py-3">{c.product_count ?? 0}</td>
                                        <td className="px-3 py-3">
                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={c.is_active !== false}
                                                aria-label={`Show ${c.name} to customers`}
                                                disabled={update.isPending}
                                                onClick={() => update.mutate({ id: c._id, payload: { is_active: c.is_active === false } })}
                                                className={`relative h-5 w-9 rounded-full transition-colors ${c.is_active !== false ? "bg-[#A8757B]" : "bg-[#DDCCC0]"}`}
                                            >
                                                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${c.is_active !== false ? "left-[18px]" : "left-0.5"}`} />
                                            </button>
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex justify-end gap-3">
                                                <button type="button" onClick={() => setForm(c)} className="flex items-center gap-1 text-[#A8757B] hover:underline"><Pencil size={13} /> Edit</button>
                                                <button type="button" onClick={() => setDeleting(c)} className="flex items-center gap-1 text-red-600 hover:underline"><Trash2 size={13} /> Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Card>

            {form && <CategoryForm category={form === "new" ? null : form} onClose={() => setForm(null)} />}

            {deleting && (
                <Modal title="Delete category" onClose={() => setDeleting(null)}>
                    <p className="text-sm">Delete <b>{deleting.name}</b>?{(deleting.product_count ?? 0) > 0 ? ` It has ${deleting.product_count} products, so the server will refuse. Hide it instead.` : " This cannot be undone."}</p>
                    <div className="mt-5 flex justify-end gap-2">
                        <button type="button" onClick={() => setDeleting(null)} className={ghostButtonClass}>Cancel</button>
                        <button type="button" disabled={remove.isPending} onClick={() => remove.mutate(deleting._id, { onSettled: () => setDeleting(null) })} className={dangerButtonClass}>Delete</button>
                    </div>
                </Modal>
            )}
        </div>
    );
};

export default AdminCategoriesPage;