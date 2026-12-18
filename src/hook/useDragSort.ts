import { useState, type DragEvent, type KeyboardEvent } from "react";

// Drag and drop to change the order of a list (the handle can also be moved with the arrow keys).
// onSort gets the ids of all items in the new order, and a function that goes back to the old order (if saving fails).
export const useDragSort = <T extends { _id: string }>(items: T[], onSort: (ids: string[], rollback: () => void) => void) => {
    // the new order is shown at once, until the server list changes
    const [local, setLocal] = useState<{ ids: string[]; base: T[] } | null>(null);
    const [dragId, setDragId] = useState<string | null>(null);
    const [overId, setOverId] = useState<string | null>(null);

    const sorted = local && local.base === items ? local.ids.map((id) => items.find((i) => i._id === id)).filter((i): i is T => Boolean(i)) : items;

    const move = (id: string, to: number) => {
        const ids = sorted.map((i) => i._id);
        const from = ids.indexOf(id);
        if (from < 0 || to < 0 || to >= ids.length || from === to) return;

        ids.splice(to, 0, ids.splice(from, 1)[0]);
        setLocal({ ids, base: items });
        onSort(ids, () => setLocal(null));
    };

    const end = () => {
        setDragId(null);
        setOverId(null);
    };

    return {
        items: sorted,
        dragId,
        overId,
        // put on the small grip button of a row
        handleProps: (id: string, index: number) => ({
            draggable: true,
            onDragStart: (e: DragEvent<HTMLElement>) => {
                setDragId(id);
                e.dataTransfer.effectAllowed = "move";
                const row = e.currentTarget.closest("[data-row]");
                if (row) e.dataTransfer.setDragImage(row, 24, 24);
            },
            onDragEnd: end,
            onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
                if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                e.preventDefault();
                move(id, index + (e.key === "ArrowUp" ? -1 : 1));
            },
        }),
        // put on the whole row
        rowProps: (id: string, index: number) => ({
            "data-row": true,
            onDragOver: (e: DragEvent<HTMLElement>) => {
                if (!dragId) return;
                e.preventDefault();
                setOverId(id);
            },
            onDrop: (e: DragEvent<HTMLElement>) => {
                e.preventDefault();
                if (dragId && dragId !== id) move(dragId, index);
                end();
            },
        }),
    };
};
