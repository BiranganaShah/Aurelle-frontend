const cell = (value: string | number | null | undefined) => `"${String(value ?? "").replace(/"/g, '""')}"`;

// Downloads rows (the first row is the heading) as a CSV file that opens correctly in Excel
export const downloadCsv = (filename: string, rows: (string | number | null | undefined)[][]) => {
    const csv = `\uFEFF${rows.map((row) => row.map(cell).join(",")).join("\r\n")}`;
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
};
