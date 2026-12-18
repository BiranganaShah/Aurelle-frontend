import type { ReactNode } from "react";
import { useInView } from "../../hook/useInView";

interface RevealProps {
    children: ReactNode;
    delay?: number; // milliseconds
    className?: string;
}

// Content fades up softly when it is scrolled into view.
const Reveal = ({ children, delay = 0, className = "" }: RevealProps) => {
    const { ref, inView } = useInView<HTMLDivElement>();

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delay}ms` }}
            className={`transition-all duration-700 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                inView ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            } ${className}`}
        >
            {children}
        </div>
    );
};

export default Reveal;
