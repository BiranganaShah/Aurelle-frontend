import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, EyeOff, MessageSquareOff, Trash2, X } from "lucide-react";
import { useAdminReviews, useReviewActions } from "../../../hook/api/useAdmin";
import { Pagination } from "../../../components/admin/kit";
import { Card, PageTitle, formatDate, ghostButtonClass } from "../../../components/admin/ui";

const TABS = [
    { value: "", label: "All" },
    { value: "visible", label: "Visible" },
    { value: "hidden", label: "Hidden" },
];

const Stars = ({ n, size = "text-base" }: { n: number; size?: string }) => (
    <span className={`whitespace-nowrap ${size} text-[#A8757B]`} aria-label={`${n} out of 5`}>
        {"★".repeat(n)}
        <span className="text-[#DDCCC0]">{"★".repeat(5 - n)}</span>
    </span>
);

const Avatar = ({ name }: { name: string }) => (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F1E4DA] text-sm font-medium text-[#A8757B]">
        {name.trim().charAt(0).toUpperCase() || "C"}
    </span>
);

const SkeletonCard = () => (
    <Card className="animate-pulse p-5">
        <div className="flex gap-3">
            <div className="h-14 w-12 rounded bg-[#EADFD5]" />
            <div className="flex-1 space-y-2">
                <div className="h-3 w-1/3 rounded bg-[#EADFD5]" />
                <div className="h-3 w-1/4 rounded bg-[#F1E4DA]" />
            </div>
        </div>
        <div className="mt-4 space-y-2">
            <div className="h-3 w-full rounded bg-[#F1E4DA]" />
            <div className="h-3 w-4/5 rounded bg-[#F1E4DA]" />
        </div>
    </Card>
);

// 1 2 3 ... 12 style page list
const ReviewText = ({ text }: { text: string }) => {
    const [open, setOpen] = useState(false);
    const long = text.length > 220;
    return (
        <div className="mt-3">
            <p className={`whitespace-pre-line text-sm leading-relaxed text-[#171515] ${!open && long ? "line-clamp-3" : ""}`}>{text}</p>
            {long && (
                <button type="button" onClick={() => setOpen(!open)} className="mt-1 text-xs font-medium text-[#A8757B] hover:underline">
                    {open ? "Show less" : "Read more"}
                </button>
            )}
        </div>
    );
};

const AdminReviewsPage = () => {
    const [page, setPage] = useState(1);
    const [status, setStatus] = useState("");
    const [rating, setRating] = useState("");
    const [toDelete, setToDelete] = useState<string | null>(null);
    const [lightbox, setLightbox] = useState<{ urls: string[]; index: number } | null>(null);

    const { data, isLoading, isError, isFetching, refetch } = useAdminReviews({ page, status: status || undefined, rating: rating || undefined });
    const { hide, remove } = useReviewActions();
    const reviews = data?.reviews ?? [];

    // keyboard support for the photo viewer
    useEffect(() => {
        if (!lightbox) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") setLightbox(null);
            if (e.key === "ArrowRight") setLightbox((l) => l && { ...l, index: (l.index + 1) % l.urls.length });
            if (e.key === "ArrowLeft") setLightbox((l) => l && { ...l, index: (l.index - 1 + l.urls.length) % l.urls.length });
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [lightbox]);

    const hasFilters = Boolean(status || rating);
    const clearFilters = () => { setStatus(""); setRating(""); setPage(1); };

    return (
        <div>
            <PageTitle title="Reviews" text={data ? `${data.total} review${data.total === 1 ? "" : "s"}` : undefined} />

            {/* Filters */}
            <Card className="mb-5 space-y-4 p-4">
                <div className="flex flex-wrap items-center gap-2">
                    {TABS.map((t) => (
                        <button
                            key={t.value}
                            type="button"
                            onClick={() => { setStatus(t.value); setPage(1); }}
                            className={`rounded-full px-4 py-1.5 text-sm transition-colors ${status === t.value ? "bg-[#171515] text-white" : "bg-[#F1E4DA] hover:bg-[#EADFD5]"}`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-[#E3D5CA] pt-4">
                    <span className="mr-1 text-xs uppercase tracking-wide text-[#766D66]">Rating</span>
                    {["", "5", "4", "3", "2", "1"].map((r) => (
                        <button
                            key={r || "all"}
                            type="button"
                            onClick={() => { setRating(r); setPage(1); }}
                            className={`rounded-full border px-3 py-1 text-sm transition-colors ${rating === r ? "border-[#A8757B] bg-[#A8757B] text-white" : "border-[#E3D5CA] bg-white hover:bg-[#F1E4DA]"}`}
                        >
                            {r ? `${r} ★` : "All"}
                        </button>
                    ))}
                    {hasFilters && (
                        <button type="button" onClick={clearFilters} className="ml-auto text-sm text-[#A8757B] hover:underline">
                            Clear filters
                        </button>
                    )}
                </div>
            </Card>

            {/* List */}
            <div className={`space-y-4 transition-opacity ${isFetching && !isLoading ? "opacity-70" : ""}`}>
                {isLoading ? (
                    <>
                        <SkeletonCard />
                        <SkeletonCard />
                        <SkeletonCard />
                    </>
                ) : isError ? (
                    <Card className="p-10 text-center">
                        <p className="text-sm text-red-600">Could not load reviews.</p>
                        <button type="button" onClick={() => refetch()} className={`${ghostButtonClass} mt-3`}>Try again</button>
                    </Card>
                ) : reviews.length === 0 ? (
                    <Card className="flex flex-col items-center p-12 text-center">
                        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F1E4DA] text-[#A8757B]">
                            <MessageSquareOff size={24} />
                        </span>
                        <p className="mt-4 text-sm font-medium">No reviews found</p>
                        <p className="mt-1 text-xs text-[#766D66]">{hasFilters ? "Try changing or clearing the filters." : "Customer reviews will show up here."}</p>
                        {hasFilters && <button type="button" onClick={clearFilters} className={`${ghostButtonClass} mt-4`}>Clear filters</button>}
                    </Card>
                ) : (
                    reviews.map((r) => {
                        const customer = r.user_id?.name ?? "Customer";
                        const urls = (r.images ?? []).map((i) => i.url);
                        return (
                            <Card key={r._id} className={`p-5 transition-shadow hover:shadow-sm ${r.is_hidden ? "bg-[#F7EFE8]" : ""}`}>
                                {/* Top row */}
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <img src={r.product_id?.images?.[0]?.url} alt="" className="h-14 w-12 shrink-0 rounded-md bg-[#EADFD5] object-cover" />
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium">{r.product_id?.name ?? "Deleted product"}</p>
                                            <div className="mt-1 flex items-center gap-2">
                                                <Stars n={r.rating} />
                                                <span className="text-xs text-[#766D66]">{r.rating}.0</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        {r.is_hidden && (
                                            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-800">Hidden from shop</span>
                                        )}
                                        <div className="text-right">
                                            <p className="text-xs text-[#766D66]">{formatDate(r.createdAt)}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Customer */}
                                <div className="mt-4 flex items-center gap-2.5">
                                    <Avatar name={customer} />
                                    <p className="text-sm font-medium">{customer}</p>
                                </div>

                                {/* Comment */}
                                <ReviewText text={r.comment} />

                                {/* Photos */}
                                {urls.length > 0 && (
                                    <div className="mt-3 flex flex-wrap gap-2">
                                        {urls.map((url, i) => (
                                            <button
                                                key={url}
                                                type="button"
                                                onClick={() => setLightbox({ urls, index: i })}
                                                aria-label={`Open photo ${i + 1}`}
                                                className="overflow-hidden rounded-lg border border-[#E3D5CA] transition-transform hover:scale-[1.03]"
                                            >
                                                <img src={url} alt="Photo from the customer" className="h-20 w-20 object-cover" />
                                            </button>
                                        ))}
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E3D5CA] pt-4 text-sm">
                                    <button
                                        type="button"
                                        disabled={hide.isPending}
                                        onClick={() => hide.mutate({ id: r._id, hidden: !r.is_hidden })}
                                        className={`${ghostButtonClass} flex items-center gap-1.5`}
                                    >
                                        {r.is_hidden ? <><Eye size={15} /> Show again</> : <><EyeOff size={15} /> Hide</>}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setToDelete(r._id)}
                                        className={`${ghostButtonClass} flex items-center gap-1.5 text-red-600`}
                                    >
                                        <Trash2 size={15} /> Delete
                                    </button>
                                </div>
                            </Card>
                        );
                    })
                )}
            </div>

            {/* Pagination */}
            {data && data.pages > 1 && (
                <Pagination className="mt-4" page={page} pages={data.pages} onPage={setPage} summary={<>Page {data.page} of {data.pages}</>} />
            )}

            {/* Delete confirmation */}
            {toDelete && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setToDelete(null)}>
                    <div role="dialog" aria-modal="true" className="w-full max-w-sm rounded-xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-red-50 text-red-600">
                            <Trash2 size={20} />
                        </span>
                        <h2 className="mt-4 text-base font-semibold">Delete this review?</h2>
                        <p className="mt-1 text-sm text-[#766D66]">This removes it for good and cannot be undone. If you only want to take it off the shop, use Hide instead.</p>
                        <div className="mt-5 flex justify-end gap-2 text-sm">
                            <button type="button" onClick={() => setToDelete(null)} className={ghostButtonClass}>Cancel</button>
                            <button
                                type="button"
                                disabled={remove.isPending}
                                onClick={() => remove.mutate(toDelete, { onSettled: () => setToDelete(null) })}
                                className="rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700 disabled:opacity-60"
                            >
                                {remove.isPending ? "Deleting..." : "Delete"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Photo viewer */}
            {lightbox && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setLightbox(null)}>
                    <button type="button" aria-label="Close" onClick={() => setLightbox(null)} className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20">
                        <X size={20} />
                    </button>
                    {lightbox.urls.length > 1 && (
                        <button
                            type="button"
                            aria-label="Previous photo"
                            onClick={(e) => { e.stopPropagation(); setLightbox({ ...lightbox, index: (lightbox.index - 1 + lightbox.urls.length) % lightbox.urls.length }); }}
                            className="absolute left-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                        >
                            <ChevronLeft size={22} />
                        </button>
                    )}
                    <img src={lightbox.urls[lightbox.index]} alt="Customer photo" onClick={(e) => e.stopPropagation()} className="max-h-[85vh] max-w-full rounded-lg object-contain" />
                    {lightbox.urls.length > 1 && (
                        <button
                            type="button"
                            aria-label="Next photo"
                            onClick={(e) => { e.stopPropagation(); setLightbox({ ...lightbox, index: (lightbox.index + 1) % lightbox.urls.length }); }}
                            className="absolute right-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
                        >
                            <ChevronRight size={22} />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default AdminReviewsPage;
