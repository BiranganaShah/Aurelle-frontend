import { useEffect, useRef, useState } from "react";

// true once the element has been scrolled into view (used for scroll animations)
export const useInView = <T extends HTMLElement = HTMLDivElement>(threshold = 0.15) => {
    const ref = useRef<T | null>(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) return;

        // very old browsers: just show the content
        if (typeof IntersectionObserver === "undefined") {
            setInView(true);
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setInView(true);
                    observer.disconnect(); // animate only once
                }
            },
            { threshold }
        );

        observer.observe(element);
        return () => observer.disconnect();
    }, [threshold]);

    return { ref, inView };
};
