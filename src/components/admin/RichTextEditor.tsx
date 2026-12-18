import { useEffect, useRef } from "react";
import { Bold, Italic, Link2, List, ListOrdered, Underline } from "lucide-react";
import { isSafeHref, richTextFromDom, richTextToHtml } from "../../utils/richText";

const TOOLS = [
    { command: "bold", label: "Bold", icon: Bold },
    { command: "italic", label: "Italic", icon: Italic },
    { command: "underline", label: "Underline", icon: Underline },
    { command: "insertUnorderedList", label: "Bullet list", icon: List },
    { command: "insertOrderedList", label: "Numbered list", icon: ListOrdered },
] as const;

interface Props {
    value: string;
    onChange: (value: string) => void;
    maxLength: number;
    placeholder?: string;
}

// Text box with a small toolbar. What the admin sees is what customers see.
// The text is saved in the format of utils/richText.ts (no HTML is stored).
// Give it a new `key` to load another text.
const RichTextEditor = ({ value, onChange, maxLength, placeholder }: Props) => {
    const box = useRef<HTMLDivElement>(null);
    const lastGood = useRef("");

    useEffect(() => {
        if (!box.current) return;
        box.current.innerHTML = richTextToHtml(value);
        lastGood.current = box.current.innerHTML;
        // only when the editor opens: later changes come from typing
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const sync = () => {
        const el = box.current;
        if (!el) return;

        // an empty box can keep a stray <br>, which would hide the placeholder
        if (!el.textContent?.trim() && !el.querySelector("li")) el.innerHTML = "";

        const text = richTextFromDom(el);
        if (text.length > maxLength) {
            el.innerHTML = lastGood.current; // too long: go back to the last text that fits
            return;
        }
        lastGood.current = el.innerHTML;
        onChange(text);
    };

    const run = (command: string, argument?: string) => {
        box.current?.focus();
        document.execCommand(command, false, argument);
        sync();
    };

    const addLink = () => {
        const url = window.prompt("Link address (https://... or /shop). Leave empty to remove the link.", "https://");
        if (url === null) return;
        if (!url.trim() || url.trim() === "https://") return run("unlink");
        if (!isSafeHref(url)) return window.alert("The link must start with https://, mailto: or /");
        run("createLink", url.trim());
    };

    const button = "flex h-7 w-7 items-center justify-center rounded text-[#4A423D] hover:bg-[#F1E4DA]";

    return (
        <div className="rounded-lg border border-[#DDCCC0] bg-white focus-within:border-[#A8757B] focus-within:ring-2 focus-within:ring-[#A8757B]/15">
            <div className="flex gap-1 border-b border-[#EEE3DA] p-1.5">
                {TOOLS.map(({ command, label, icon: Icon }) => (
                    <button key={command} type="button" title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={() => run(command)} className={button}>
                        <Icon size={15} />
                    </button>
                ))}
                <button type="button" title="Link" aria-label="Link" onMouseDown={(e) => e.preventDefault()} onClick={addLink} className={button}>
                    <Link2 size={15} />
                </button>
            </div>
            <div
                ref={box}
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-multiline="true"
                aria-label="Story text"
                data-placeholder={placeholder}
                onInput={sync}
                className="rich-text min-h-[140px] px-3 py-2 text-sm leading-6 outline-none empty:before:text-[#9C9089] empty:before:content-[attr(data-placeholder)]"
            />
        </div>
    );
};

export default RichTextEditor;
