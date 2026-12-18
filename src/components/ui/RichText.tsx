import { Fragment, useMemo, type ReactNode } from "react";
import { parseRichText, type Inline } from "../../utils/richText";

const renderInline = (nodes: Inline[]): ReactNode[] =>
    nodes.map((n, i) => {
        if (n.t === "text") return n.v;
        const inner = renderInline(n.c);
        if (n.t === "a") return <a key={i} href={n.href} target={n.href.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer">{inner}</a>;
        if (n.t === "b") return <strong key={i}>{inner}</strong>;
        if (n.t === "i") return <em key={i}>{inner}</em>;
        return <u key={i}>{inner}</u>;
    });

// Shows the story text (see utils/richText.ts). Built from React elements, so no HTML is ever injected.
const RichText = ({ text, className = "" }: { text: string; className?: string }) => {
    const blocks = useMemo(() => parseRichText(text), [text]);

    return (
        <div className={`rich-text space-y-3 ${className}`}>
            {blocks.map((b, i) => {
                if (b.t === "p") {
                    return (
                        <p key={i}>
                            {b.lines.map((line, j) => (
                                <Fragment key={j}>
                                    {j > 0 && <br />}
                                    {renderInline(line)}
                                </Fragment>
                            ))}
                        </p>
                    );
                }
                const List = b.t;
                return <List key={i}>{b.items.map((item, j) => <li key={j}>{renderInline(item)}</li>)}</List>;
            })}
        </div>
    );
};

export default RichText;
