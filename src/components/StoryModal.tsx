import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import RichText from "./ui/RichText";
import { useStories } from "../hook/api/useContent";
import { STORY_VIDEO_URL } from "../constants/home";
import type { IStory } from "../types/content";

// Shown when the admin has not added any story yet
const DEFAULT_STORY: IStory = {
    _id: "default",
    title: "Crafted with care, made to be loved",
    body: "AURELLE is a fashion brand from Nepal. Every piece is chosen for its quality, its fit and the way it makes you feel. We keep the collection small and focused, and bring timeless fashion to your door, wherever in the world you are.",
    video_url: STORY_VIDEO_URL,
    image: "",
};

// Opened from the "Watch our story" button on the home page. The stories are added by the admin.
const StoryModal = ({ onClose }: { onClose: () => void }) => {
    const { data, isLoading } = useStories();
    const [index, setIndex] = useState(0);

    const stories = data && data.length > 0 ? data : [DEFAULT_STORY];
    const story = stories[Math.min(index, stories.length - 1)];

    // close with Esc and stop the page behind from scrolling
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        const previous = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = previous;
        };
    }, [onClose]);

    const go = (step: number) => setIndex((i) => (i + step + stories.length) % stories.length);

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Our story">
            <div className="absolute inset-0 bg-black/80" onClick={onClose} />

            <div className="relative max-h-[94vh] w-full max-w-4xl overflow-y-auto bg-[#F5EFE8] shadow-2xl">
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-[#A8757B]"
                >
                    <X size={18} />
                </button>

                {isLoading ? (
                    <div className="flex aspect-video items-center justify-center bg-[#EADFD5] text-sm text-[#766D66]">Loading...</div>
                ) : story.video_url ? (
                    // key: a new <video> for every story
                    <video key={story._id} src={story.video_url} poster={story.image || undefined} controls autoPlay playsInline className="aspect-video w-full bg-black" />
                ) : story.image ? (
                    <img src={story.image} alt="" className="aspect-video w-full object-cover" />
                ) : null}

                <div className="px-6 py-8 sm:px-10">
                    <div className="mb-3 flex items-center justify-between">
                        <p className="text-xs uppercase tracking-[0.3em] text-[#A8757B]">Our Story</p>
                        {stories.length > 1 && (
                            <div className="flex items-center gap-3 text-[#766D66]">
                                <button type="button" onClick={() => go(-1)} aria-label="Previous story" className="hover:text-[#171515]"><ChevronLeft size={20} /></button>
                                <span className="text-xs">{index + 1} / {stories.length}</span>
                                <button type="button" onClick={() => go(1)} aria-label="Next story" className="hover:text-[#171515]"><ChevronRight size={20} /></button>
                            </div>
                        )}
                    </div>

                    <h2 className="font-serif text-3xl leading-tight text-[#171515] sm:text-4xl">{story.title}</h2>
                    {story.body && <RichText text={story.body} className="mt-4 max-w-2xl text-sm leading-7 text-[#766D66]" />}

                    <div className="mt-7 flex flex-wrap gap-3">
                        <Link to="/shop" onClick={onClose} className="bg-[#171515] px-8 py-3 text-xs tracking-[0.2em] text-white transition-colors hover:bg-[#A8757B]">
                            SHOP THE COLLECTION
                        </Link>
                        <Link to="/about" onClick={onClose} className="border border-[#171515] px-8 py-3 text-xs tracking-[0.2em] transition-colors hover:bg-[#171515] hover:text-white">
                            ABOUT US
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StoryModal;
