import { useEffect, useState } from "react";

// A link to show a chosen file before it is saved (cleaned up when the file changes)
export const useObjectUrl = (file: File | null) => {
    const [url, setUrl] = useState("");

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- the link only exists while the file is chosen
        if (!file) return setUrl("");
        const objectUrl = URL.createObjectURL(file);
        setUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [file]);

    return url;
};
