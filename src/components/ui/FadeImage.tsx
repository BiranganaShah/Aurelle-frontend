import { useState } from "react";

interface FadeImageProps {
    src: string;
    alt: string;
    className?: string;
}

// Image that softly fades in when it appears or changes.
// Use  key={src}  from the parent if you want it to fade again for every new image.
const FadeImage = ({ src, alt, className = "" }: FadeImageProps) => {
    const [loaded, setLoaded] = useState(false);

    return (
        <img
            key={src}
            ref={(element) => {
                // image was already cached by the browser
                if (element?.complete) setLoaded(true);
            }}
            src={src}
            alt={alt}
            onLoad={() => setLoaded(true)}
            className={`${className} transition-opacity duration-700 ease-out motion-reduce:transition-none ${
                loaded ? "opacity-100" : "opacity-0"
            }`}
        />
    );
};

export default FadeImage;

