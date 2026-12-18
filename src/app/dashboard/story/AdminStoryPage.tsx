import { useState } from "react";
import { BookOpen, Clock, Eye, EyeOff, Film, Play, Plus } from "lucide-react";
import toast from "react-hot-toast";
import ConfirmDialog from "../../../components/admin/ConfirmDialog";
import ImagePicker from "../../../components/admin/ImagePicker";
import RichTextEditor from "../../../components/admin/RichTextEditor";
import { Drawer, FileDrop, ListState, Pill, StatCard, StatGrid, Toggle } from "../../../components/admin/kit";
import { Card, Field, PageTitle, buttonClass, formatDate, ghostButtonClass, inputClass } from "../../../components/admin/ui";
import { useAdminStories, useStoryActions } from "../../../hook/api/useContent";
import { toFormData } from "../../../services/contentService";
import type { IAdminStory } from "../../../types/content";
import { plainText } from "../../../utils/richText";

const MAX_VIDEO_MB = 40;
const empty = { title: "", body: "", video_url: "", sort_order: 1, is_active: true };

const hasVideo = (s: IAdminStory) => Boolean(s.video?.url || s.video_url);

const AdminStoryPage = () => {
    const { data: stories = [], isLoading, isError } = useAdminStories();
    const { save, remove } = useStoryActions();

    const [editing, setEditing] = useState<IAdminStory | "new" | null>(null);
    const [deleting, setDeleting] = useState<IAdminStory | null>(null);
    const [form, setForm] = useState(empty);
    const [image, setImage] = useState<File | null>(null);
    const [removeImage, setRemoveImage] = useState(false);
    const [video, setVideo] = useState<File | null>(null);
    const [removeVideo, setRemoveVideo] = useState(false);

    const saved = editing && editing !== "new" ? editing : null;
    const shown = stories.filter((s) => s.is_active).length;
    const lastUpdated = stories.reduce<string | null>((latest, s) => (!latest || s.updatedAt > latest ? s.updatedAt : latest), null);

    const openForm = (story: IAdminStory | "new") => {
        setEditing(story);
        setImage(null);
        setRemoveImage(false);
        setVideo(null);
        setRemoveVideo(false);
        setForm(story === "new" ? { ...empty, sort_order: Math.max(0, ...stories.map((s) => s.sort_order)) + 1 } : story);
    };

    const set = (key: keyof typeof empty, value: string | number | boolean) => setForm({ ...form, [key]: value });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!plainText(form.body)) return toast.error("Please write the story text.");

        const { title, body, video_url, sort_order, is_active } = form;
        save.mutate(
            { id: saved?._id ?? null, form: toFormData({ title, body, video_url, sort_order, is_active, remove_image: removeImage, remove_video: removeVideo }, { image, video }) },
            { onSuccess: () => setEditing(null) }
        );
    };

    const pickVideo = (file: File | null) => {
        if (file && file.size > MAX_VIDEO_MB * 1024 * 1024) return toast.error(`The video is too big. Please choose one under ${MAX_VIDEO_MB} MB.`);
        setVideo(file);
        if (file) setRemoveVideo(false);
    };

    const toggle = (s: IAdminStory) => save.mutate({ id: s._id, form: toFormData({ is_active: !s.is_active }) });
    const link = "text-[#A8757B] hover:underline";

    return (
        <div>
            <PageTitle
                title="Our Story"
                text="Manage the stories shown on your website."
                action={<button type="button" onClick={() => openForm("new")} className={`${buttonClass} flex items-center gap-2`}><Plus size={15} /> New story</button>}
            />

            <StatGrid>
                <StatCard icon={BookOpen} label="Total Stories" value={stories.length} />
                <StatCard icon={Eye} label="Shown" value={shown} />
                <StatCard icon={EyeOff} label="Hidden" value={stories.length - shown} />
                <StatCard icon={Clock} label="Last Updated" value={<span className="text-sm font-medium">{lastUpdated ? formatDate(lastUpdated) : "-"}</span>} />
            </StatGrid>

            <Card className="overflow-hidden">
                <ListState isLoading={isLoading} isError={isError} isEmpty={stories.length === 0} name="stories" emptyText="No stories yet. Customers see the default AURELLE story.">
                    <ul className="divide-y divide-[#EEE3DA]">
                        {stories.map((s) => (
                            <li key={s._id} className="grid gap-4 p-4 sm:grid-cols-[112px_1fr_auto] sm:items-center">
                                {/* photo (a play button when there is a video) */}
                                <button type="button" onClick={() => openForm(s)} aria-label={`Edit ${s.title}`} className="relative flex h-[88px] w-28 items-center justify-center overflow-hidden rounded-lg bg-[#EADFD5] text-[#A8757B]">
                                    {s.image?.url ? <img src={s.image.url} alt="" className="h-full w-full object-cover" /> : hasVideo(s) ? <Film size={26} /> : <BookOpen size={26} />}
                                    {hasVideo(s) && (
                                        <span className="absolute inset-0 flex items-center justify-center bg-black/10">
                                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white"><Play size={15} fill="currentColor" /></span>
                                        </span>
                                    )}
                                </button>

                                {/* title and the first lines of the story */}
                                <div className="min-w-0">
                                    <p className="font-serif text-lg leading-tight">{s.title}</p>
                                    <p className="mt-1 line-clamp-2 text-sm text-[#766D66]">{plainText(s.body) || "No text"}</p>
                                </div>

                                {/* order, status and the buttons under the status */}
                                <div className="flex items-center gap-5 sm:gap-6">
                                    <div className="border-[#EEE3DA] sm:border-l sm:pl-6">
                                        <p className="text-xs text-[#766D66]">Order</p>
                                        <p className="text-xl font-medium">{s.sort_order}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Pill tone={s.is_active ? "green" : "gray"}>{s.is_active ? "Shown" : "Hidden"}</Pill>
                                        <div className="flex gap-3 text-sm">
                                            <button type="button" onClick={() => openForm(s)} className={link}>Edit</button>
                                            <button type="button" onClick={() => toggle(s)} className={link}>{s.is_active ? "Hide" : "Show"}</button>
                                            <button type="button" onClick={() => setDeleting(s)} className="text-red-600 hover:underline">Delete</button>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </ListState>
            </Card>

            {editing && (
                <Drawer
                    title={saved ? "Edit story" : "New story"}
                    onClose={() => setEditing(null)}
                    footer={
                        <>
                            <button type="button" onClick={() => setEditing(null)} className={ghostButtonClass}>Cancel</button>
                            <button type="submit" form="story-form" disabled={save.isPending} className={buttonClass}>{save.isPending ? (video ? "Uploading video..." : "Saving...") : "Save Story"}</button>
                        </>
                    }
                >
                    <form id="story-form" onSubmit={submit} className="space-y-4">
                        <Field label="Title" required count={[form.title.length, 120]}>
                            <input required value={form.title} onChange={(e) => set("title", e.target.value)} maxLength={120} className={inputClass} />
                        </Field>

                        <Field label="Story" required plain count={[form.body.length, 2000]}>
                            {/* a new key loads the text of the story that is opened */}
                            <RichTextEditor key={saved?._id ?? "new"} value={form.body} onChange={(v) => set("body", v)} maxLength={2000} placeholder="Write the story..." />
                        </Field>

                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="Video (optional)" plain>
                                <FileDrop accept="video/mp4,video/webm" onFile={pickVideo} title="Upload Video" hint={`MP4 / WebM, max ${MAX_VIDEO_MB}MB`} />
                            </Field>
                            <Field label="Or video URL">
                                <input value={form.video_url} onChange={(e) => set("video_url", e.target.value)} placeholder="https://.../story.mp4" className={inputClass} />
                            </Field>
                        </div>
                        {video && <p className="-mt-2 text-xs text-[#766D66]">{video.name} ({(video.size / 1024 / 1024).toFixed(1)} MB) uploads when you press Save.</p>}
                        {saved?.video?.url && !video && (
                            <label className="-mt-2 flex items-center gap-2 text-xs text-[#766D66]">
                                <input type="checkbox" checked={removeVideo} onChange={(e) => setRemoveVideo(e.target.checked)} /> Remove the uploaded video
                            </label>
                        )}

                        <Field label="Photo (optional)" plain>
                            <ImagePicker current={removeImage ? undefined : saved?.image?.url} file={image} onChange={(f) => { setImage(f); setRemoveImage(false); }} onRemove={() => setRemoveImage(true)} />
                        </Field>

                        <Field label="Order" hint="Smaller number is shown first">
                            <input type="number" min={0} value={form.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} className={`${inputClass} w-28`} />
                        </Field>

                        <div className="flex items-center gap-2">
                            <Toggle checked={form.is_active} onChange={(v) => set("is_active", v)} label="Show to customers" />
                            <span>Show to customers</span>
                        </div>
                    </form>
                </Drawer>
            )}

            {deleting && (
                <ConfirmDialog
                    title="Delete this story?"
                    text={`“${deleting.title}” will be removed from the website together with its photo and video. This cannot be undone. If you may want it back, hide it instead.`}
                    busy={remove.isPending}
                    onClose={() => setDeleting(null)}
                    onConfirm={() => remove.mutate(deleting._id, { onSettled: () => setDeleting(null) })}
                />
            )}
        </div>
    );
};

export default AdminStoryPage;
