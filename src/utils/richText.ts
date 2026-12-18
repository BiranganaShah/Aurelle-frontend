// A very small, safe text format for the story text.
// It is stored as plain text and shown as React elements (never as raw HTML), so it cannot run scripts.
//   **bold**   *italic*   ++underline++   [link text](https://...)
//   "- item" is a bullet list, "1. item" is a numbered list, a blank line starts a new paragraph.

export type Inline =
    | { t: "text"; v: string }
    | { t: "b" | "i" | "u"; c: Inline[] }
    | { t: "a"; href: string; c: Inline[] };

export type Block = { t: "p"; lines: Inline[][] } | { t: "ul" | "ol"; items: Inline[][] };

// links must stay on the website or be a normal web / mail address
export const isSafeHref = (href: string) => /^(https?:\/\/|mailto:|\/(?!\/))/i.test(href.trim());

// index of the closing mark (skips escaped characters), or -1
const findClose = (s: string, mark: string, from: number) => {
    for (let j = from; j < s.length; j++) {
        if (s[j] === "\\") { j++; continue; }
        if (mark === "*" && s.startsWith("**", j)) { j++; continue; }
        if (j > from && s.startsWith(mark, j)) return j;
    }
    return -1;
};

const MARKS = [["**", "b"], ["++", "u"], ["*", "i"]] as const;

const parseInline = (s: string): Inline[] => {
    const out: Inline[] = [];
    let buf = "";
    const flush = () => {
        if (buf) out.push({ t: "text", v: buf });
        buf = "";
    };

    let i = 0;
    outer: while (i < s.length) {
        const ch = s[i];

        if (ch === "\\" && i + 1 < s.length) {
            buf += s[i + 1];
            i += 2;
            continue;
        }

        for (const [mark, t] of MARKS) {
            if (!s.startsWith(mark, i)) continue;
            const end = findClose(s, mark, i + mark.length);
            if (end < 0) continue;
            flush();
            out.push({ t, c: parseInline(s.slice(i + mark.length, end)) });
            i = end + mark.length;
            continue outer;
        }

        if (ch === "[") {
            const close = findClose(s, "]", i + 1);
            if (close > 0 && s[close + 1] === "(") {
                const end = s.indexOf(")", close + 2);
                const href = end > 0 ? s.slice(close + 2, end) : "";
                if (end > 0 && isSafeHref(href)) {
                    flush();
                    out.push({ t: "a", href: href.trim(), c: parseInline(s.slice(i + 1, close)) });
                    i = end + 1;
                    continue;
                }
            }
        }

        buf += ch;
        i++;
    }

    flush();
    return out;
};

export const parseRichText = (src: string): Block[] => {
    const blocks: Block[] = [];
    let lines: string[] = [];
    let list: { t: "ul" | "ol"; items: Inline[][] } | null = null;

    const endParagraph = () => {
        if (lines.length) blocks.push({ t: "p", lines: lines.map(parseInline) });
        lines = [];
    };
    const endList = () => {
        if (list) blocks.push(list);
        list = null;
    };

    for (const line of src.replace(/\r/g, "").split("\n")) {
        const bullet = line.match(/^- (.*)$/);
        const numbered = line.match(/^\d+\. (.*)$/);
        const item = bullet ?? numbered;

        if (item) {
            endParagraph();
            const kind = bullet ? "ul" : "ol";
            if (!list || list.t !== kind) {
                endList();
                list = { t: kind, items: [] };
            }
            list.items.push(parseInline(item[1]));
        } else if (!line.trim()) {
            endParagraph();
            endList();
        } else {
            endList();
            lines.push(line);
        }
    }

    endParagraph();
    endList();
    return blocks;
};

const inlineText = (nodes: Inline[]): string => nodes.map((n) => (n.t === "text" ? n.v : inlineText(n.c))).join("");

// the text without any marks (for short previews in lists)
export const plainText = (src: string): string =>
    parseRichText(src)
        .map((b) => (b.t === "p" ? b.lines.map(inlineText).join(" ") : b.items.map(inlineText).join(" ")))
        .join(" ")
        .trim();

// ---------- editor side: markup <-> editable HTML ----------

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const inlineHtml = (nodes: Inline[]): string =>
    nodes
        .map((n) => {
            if (n.t === "text") return escapeHtml(n.v);
            const inner = inlineHtml(n.c);
            if (n.t === "a") return `<a href="${escapeHtml(n.href)}">${inner}</a>`;
            return `<${n.t}>${inner}</${n.t}>`;
        })
        .join("");

// markup -> HTML for the editor (text is escaped, links are checked)
export const richTextToHtml = (src: string): string =>
    parseRichText(src)
        .map((b, index) => {
            if (b.t !== "p") return `<${b.t}>${b.items.map((it) => `<li>${inlineHtml(it)}</li>`).join("")}</${b.t}>`;
            const gap = index > 0 ? "<div><br></div>" : "";
            return gap + b.lines.map((l) => `<div>${inlineHtml(l) || "<br>"}</div>`).join("");
        })
        .join("");

const escapeText = (s: string) => s.replace(/[\\*[\]]/g, "\\$&").replace(/\+\+/g, "\\+\\+").replace(/\u00a0/g, " ");

const inlineFromDom = (node: Node): string => {
    if (node.nodeType === Node.TEXT_NODE) return escapeText(node.textContent ?? "");
    if (!(node instanceof HTMLElement)) return "";

    const inner = Array.from(node.childNodes).map(inlineFromDom).join("");
    switch (node.tagName) {
        case "B":
        case "STRONG":
            return inner.trim() ? `**${inner}**` : inner;
        case "I":
        case "EM":
            return inner.trim() ? `*${inner}*` : inner;
        case "U":
            return inner.trim() ? `++${inner}++` : inner;
        case "A": {
            const href = node.getAttribute("href") ?? "";
            return isSafeHref(href) ? `[${inner}](${href})` : inner;
        }
        case "BR":
            return "\n";
        default:
            return inner;
    }
};

// a normal line must not look like a list item
const asLine = (text: string) => (/^(- |\d+\. )/.test(text) ? `\\${text}` : text);

// editable HTML -> markup
export const richTextFromDom = (root: HTMLElement): string => {
    const lines: string[] = [];
    let loose: Node[] = [];
    const flushLoose = () => {
        if (loose.length) lines.push(asLine(loose.map(inlineFromDom).join("").replace(/\n+$/, "")));
        loose = [];
    };

    root.childNodes.forEach((node) => {
        const tag = node instanceof HTMLElement ? node.tagName : "";

        if (tag === "UL" || tag === "OL") {
            flushLoose();
            Array.from((node as HTMLElement).children).forEach((li, index) => {
                const text = Array.from(li.childNodes).map(inlineFromDom).join("").replace(/\n+/g, " ").trim();
                lines.push(`${tag === "UL" ? "-" : `${index + 1}.`} ${text}`);
            });
        } else if (tag === "DIV" || tag === "P") {
            flushLoose();
            lines.push(asLine(Array.from(node.childNodes).map(inlineFromDom).join("").replace(/\n+$/, "")));
        } else {
            loose.push(node);
        }
    });

    flushLoose();
    return lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
};
