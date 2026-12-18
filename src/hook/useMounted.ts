import { useEffect, useState } from "react";

// true a moment after the page appears - used for small "fade in" animations
export const useMounted = (delay = 60) => {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setMounted(true), delay);
        return () => clearTimeout(timer);
    }, [delay]);

    return mounted;
};
