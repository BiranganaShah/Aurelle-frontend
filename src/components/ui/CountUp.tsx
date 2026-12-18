import { useEffect, useState } from "react";
import { useInView } from "../../hook/useInView";

interface CountUpProps {
    end: number;
    suffix?: string;
    duration?: number; // milliseconds
}

// A number that counts up once when it appears on screen.
const CountUp = ({ end, suffix = "", duration = 1600 }: CountUpProps) => {
    const { ref, inView } = useInView<HTMLSpanElement>(0.4);
    const [value, setValue] = useState(0);

    useEffect(() => {
        if (!inView) return;

        // people who prefer less motion see the final number directly
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setValue(end);
            return;
        }

        let frame = 0;
        const start = performance.now();

        const tick = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // slows down at the end
            setValue(Math.round(end * eased));

            if (progress < 1) frame = requestAnimationFrame(tick);
        };

        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [inView, end, duration]);

    return (
        <span ref={ref}>
            {value.toLocaleString("en-US")}
            {suffix}
        </span>
    );
};

export default CountUp;
