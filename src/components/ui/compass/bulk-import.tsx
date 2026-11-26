"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, Check, CircleCheck, CircleExclamationPoint, Download, File, Minus } from "@/components/ui/icons";
import { FileUpload } from "@/components/ui/application/file-upload/file-upload-base";
import { Button } from "@/components/ui/base/buttons/button";
import { NativeSelect } from "@/components/ui/base/select/select-native";
import { cx } from "@/utils/cx";
import { Alert } from "./alert";
import { Stepper } from "./stepper";

/* ---------- CSV helpers ---------- */

/**
 * Parses CSV text into rows of cells. Handles quoted cells, doubled quotes, line breaks inside quotes, Windows line
 * endings and a byte-order mark. The delimiter (comma, semicolon or tab) is detected from the first line.
 */
export const parseCsv = (text: string, delimiter?: string): string[][] => {
    const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
    let d = delimiter;
    if (!d) {
        const firstLine = input.split(/\r?\n/, 1)[0] ?? "";
        const count = (ch: string) => firstLine.split(ch).length - 1;
        d = [",", ";", "\t"].reduce((best, ch) => (count(ch) > count(best) ? ch : best), ",");
    }
    const rows: string[][] = [];
    let row: string[] = [];
    let cell = "";
    let quoted = false;
    for (let i = 0; i < input.length; i++) {
        const ch = input[i];
        if (quoted) {
            if (ch === '"') {
                if (input[i + 1] === '"') {
                    cell += '"';
                    i++;
                } else quoted = false;
            } else cell += ch;
        } else if (ch === '"' && cell === "") quoted = true;
        else if (ch === d) {
            row.push(cell);
            cell = "";
        } else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && input[i + 1] === "\n") i++;
            row.push(cell);
            rows.push(row);
            row = [];
            cell = "";
        } else cell += ch;
    }
    if (cell !== "" || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }
    return rows.filter((r) => r.some((c) => c.trim() !== ""));
};

const csvCell = (value: string) => {
    // A leading =, +, - or @ would run as a formula when the report is opened in a spreadsheet.
    const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
const toCsv = (rows: string[][]) => rows.map((r) => r.map(csvCell).join(",")).join("\r\n");

const download = (name: string, text: string) => {
    const url = URL.createObjectURL(new Blob(["﻿", text], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
};

const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

/* ---------- types ---------- */

export interface BulkImportField {
    /** The key each imported row uses for this value. */
    id: string;
    /** The field's name as people know it, e.g. "Email". Also matched against the file's column names. */
    label: string;
    /** The import can't continue until a column is matched, and rows with an empty value are reported. */
    isRequired?: boolean;
    /** Other column names to match automatically, e.g. ["e-mail", "email address"]. */
    aliases?: string[];
    /** A sample value for the template file, e.g. "ana@example.com". */
    example?: string;
    /** Built-in check: `number`, `email`, or `date` (YYYY-MM-DD). Default `text` (no check). */
    type?: "text" | "number" | "email" | "date";
    /** Reports rows that repeat a value already seen in the file (ids, emails). */
    isUnique?: boolean;
    /** Your own check. Return a message to report the row, or nothing to accept it. */
    validate?: (value: string, row: Record<string, string>) => string | null | undefined;
}

export interface BulkImportError {
    /** The row's line in the file, counting the heading row as 1. */
    row: number;
    fieldId: string;
    /** The column name in the file. */
    column: string;
    value: string;
    message: string;
}

export interface BulkImportResult {
    /** The valid rows, keyed by field id. */
    rows: Record<string, string>[];
    /** How many rows were left out because of problems. */
    skipped: number;
    errors: BulkImportError[];
    fileName: string;
}

export interface BulkImportProps {
    /** The fields a row can have. */
    fields: BulkImportField[];
    /** Called with the valid rows when the person confirms. Return a promise to show progress; reject it to show a failure message. */
    onImport: (result: BulkImportResult) => void | Promise<void>;
    /** Shows a Cancel button on the first step. */
    onCancel?: () => void;
    /** Called when the person finishes on the last screen. */
    onDone?: () => void;
    /** What one row is, for the copy: `{ singular: "customer", plural: "customers" }`. Default row/rows. */
    noun?: { singular: string; plural: string };
    /** Largest number of rows accepted. Default 5,000. */
    maxRows?: number;
    /** Largest file size in bytes. Default 5 MB. */
    maxSize?: number;
    /** Starts with this file already loaded, e.g. text pasted elsewhere or a file picked on a previous screen. */
    initialFile?: { name: string; text: string };
    /** With `initialFile`, the step to open on. Default `map`. */
    initialStep?: "map" | "review";
    className?: string;
}

type Step = "upload" | "map" | "review" | "done";
interface Parsed {
    name: string;
    headers: string[];
    records: string[][];
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const SHOWN_ERRORS = 50;

const autoMap = (headers: string[], fields: BulkImportField[]) => {
    const mapping: Record<number, string> = {};
    const used = new Set<string>();
    headers.forEach((header, i) => {
        const h = normalize(header);
        const match = fields.find((f) => !used.has(f.id) && [f.label, f.id, ...(f.aliases ?? [])].some((n) => normalize(n) === h));
        if (match) {
            mapping[i] = match.id;
            used.add(match.id);
        }
    });
    return mapping;
};

const load = (name: string, text: string, maxRows: number): Parsed | string => {
    const rows = parseCsv(text);
    if (rows.length === 0) return "This file is empty. Choose a file with a heading row and at least one row of data.";
    if (rows.length === 1) return "This file only has a heading row. Add at least one row of data and upload it again.";
    if (rows.length - 1 > maxRows) return `This file has ${(rows.length - 1).toLocaleString()} rows. The most you can import at once is ${maxRows.toLocaleString()}; split the file and import each part.`;
    const headers = rows[0].map((h, i) => h.trim() || `Column ${i + 1}`);
    return { name, headers, records: rows.slice(1) };
};

/**
 * Import many records from a CSV file in three steps: upload, match the file's columns to your fields, then review
 * problems row by row before importing the valid rows. Parsing and checks run in the browser; `onImport` receives the
 * clean rows.
 */
export const BulkImport = ({ fields, onImport, onCancel, onDone, noun = { singular: "row", plural: "rows" }, maxRows = 5000, maxSize = 5 * 1024 * 1024, initialFile, initialStep = "map", className }: BulkImportProps) => {
    const [initial] = useState(() => {
        if (!initialFile) return null;
        const parsed = load(initialFile.name, initialFile.text, maxRows);
        return typeof parsed === "string" ? null : parsed;
    });
    const [file, setFile] = useState<Parsed | null>(initial);
    const [mapping, setMapping] = useState<Record<number, string>>(() => (initial ? autoMap(initial.headers, fields) : {}));
    const [step, setStep] = useState<Step>(initial ? initialStep : "upload");
    const [uploadError, setUploadError] = useState<string | null>(null);
    const [isImporting, setIsImporting] = useState(false);
    const [importError, setImportError] = useState(false);
    const [imported, setImported] = useState<BulkImportResult | null>(null);

    const count = (n: number) => `${n.toLocaleString()} ${n === 1 ? noun.singular : noun.plural}`;
    const mbLimit = Math.round((maxSize / 1024 / 1024) * 10) / 10;

    const accept = (name: string, text: string) => {
        const parsed = load(name, text, maxRows);
        if (typeof parsed === "string") return setUploadError(parsed);
        setUploadError(null);
        setFile(parsed);
        setMapping(autoMap(parsed.headers, fields));
        setStep("map");
    };

    const missing = fields.filter((f) => f.isRequired && !Object.values(mapping).includes(f.id));

    const result = useMemo<BulkImportResult | null>(() => {
        if (!file) return null;
        const columnOf: Record<string, number> = {};
        for (const [index, fieldId] of Object.entries(mapping)) if (fieldId) columnOf[fieldId] = Number(index);
        const mapped = fields.filter((f) => columnOf[f.id] !== undefined);
        const seen: Record<string, Map<string, number>> = {};
        const errors: BulkImportError[] = [];
        const rows: Record<string, string>[] = [];
        let skipped = 0;
        file.records.forEach((record, i) => {
            const line = i + 2;
            const row: Record<string, string> = {};
            for (const f of mapped) row[f.id] = (record[columnOf[f.id]] ?? "").trim();
            let bad = false;
            for (const f of mapped) {
                const value = row[f.id];
                let message: string | null | undefined;
                if (value === "") message = f.isRequired ? `${f.label} is missing.` : null;
                else if (f.type === "number" && !Number.isFinite(Number(value.replace(/,/g, "")))) message = `${f.label} must be a number.`;
                else if (f.type === "email" && !EMAIL.test(value)) message = "Enter an email address like name@example.com.";
                else if (f.type === "date" && (!DATE.test(value) || Number.isNaN(Date.parse(value)))) message = "Use the date format YYYY-MM-DD.";
                if (!message && value !== "" && f.isUnique) {
                    const map = (seen[f.id] ??= new Map());
                    const key = value.toLowerCase();
                    const firstLine = map.get(key);
                    if (firstLine !== undefined) message = `Same ${f.label.toLowerCase()} as row ${firstLine}.`;
                    else map.set(key, line);
                }
                if (!message && value !== "") message = f.validate?.(value, row);
                if (message) {
                    bad = true;
                    errors.push({ row: line, fieldId: f.id, column: file.headers[columnOf[f.id]], value, message });
                }
            }
            if (bad) skipped++;
            else rows.push(row);
        });
        return { rows, skipped, errors, fileName: file.name };
    }, [file, mapping, fields]);

    const downloadReport = (r: BulkImportResult) =>
        download(`${r.fileName.replace(/\.[^.]+$/, "")}-problems.csv`, toCsv([["Row", "Column", "Value", "Problem"], ...r.errors.map((e) => [String(e.row), e.column, e.value, e.message])]));

    const downloadTemplate = () => download(`${noun.plural.replace(/\s+/g, "-")}-template.csv`, toCsv([fields.map((f) => f.label), fields.map((f) => f.example ?? "")]));

    const runImport = async () => {
        if (!result) return;
        setImportError(false);
        setIsImporting(true);
        try {
            await onImport(result);
            setImported(result);
            setStep("done");
        } catch {
            setImportError(true);
        } finally {
            setIsImporting(false);
        }
    };

    const reset = () => {
        setFile(null);
        setMapping({});
        setImported(null);
        setUploadError(null);
        setImportError(false);
        setStep("upload");
    };

    const stepIndex = { upload: 0, map: 1, review: 2, done: 3 }[step];
    const th = "border-b border-secondary bg-secondary px-4 py-2.5 text-left text-xs font-semibold text-quaternary";
    const td = "border-b border-secondary px-4 py-3 align-middle text-sm";

    return (
        <div className={cx("flex flex-col gap-6", className)}>
            <Stepper size="sm" current={stepIndex} steps={[{ title: "Upload file" }, { title: "Match columns" }, { title: "Review and import" }]} />

            {step === "upload" && (
                <div className="flex flex-col gap-4">
                    {uploadError && (
                        <Alert color="error" variant="subtle" title="We couldn't use that file">
                            {uploadError}
                        </Alert>
                    )}
                    <FileUpload.Root>
                        <FileUpload.DropZone
                            accept=".csv,text/csv"
                            allowsMultiple={false}
                            maxSize={maxSize}
                            hint={`CSV, up to ${mbLimit} MB and ${maxRows.toLocaleString()} rows`}
                            onDropFiles={(files) => {
                                const f = files[0];
                                if (!f) return;
                                f.text().then(
                                    (text) => accept(f.name, text),
                                    () => setUploadError("The file couldn't be read. Check that it isn't open in another app, then try again."),
                                );
                            }}
                            onDropUnacceptedFiles={() => setUploadError("That isn't a CSV file. In your spreadsheet app, choose Save as or Download, pick CSV, and upload that file.")}
                            onSizeLimitExceed={() => setUploadError(`That file is larger than ${mbLimit} MB. Split it into smaller files and import each one.`)}
                        />
                    </FileUpload.Root>
                    <div className="rounded-xl bg-secondary p-4">
                        <p className="text-sm font-semibold text-primary">Columns we look for</p>
                        <p className="mt-0.5 text-sm text-tertiary">The first row of the file should name its columns. The order doesn't matter, and you can match them yourself in the next step.</p>
                        <ul className="mt-3 flex flex-wrap gap-2">
                            {fields.map((f) => (
                                <li key={f.id} className="rounded-md bg-primary px-2 py-1 text-xs font-medium text-secondary ring-1 ring-primary ring-inset">
                                    {f.label}
                                    {f.isRequired && <span className="text-tertiary"> (required)</span>}
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Button variant="link" size="sm" iconLeading={Download} onClick={downloadTemplate}>
                            Download a template
                        </Button>
                        {onCancel && (
                            <Button variant="secondary" size="sm" onClick={onCancel}>
                                Cancel
                            </Button>
                        )}
                    </div>
                </div>
            )}

            {step === "map" && file && (
                <div className="flex flex-col gap-4">
                    <div className="flex items-center gap-2 text-sm text-tertiary">
                        <File aria-hidden="true" className="size-4 shrink-0 text-fg-quaternary" />
                        <span className="min-w-0 truncate font-medium text-secondary">{file.name}</span>
                        <span className="shrink-0">· {count(file.records.length)}</span>
                    </div>
                    <div className="overflow-x-auto rounded-xl ring-1 ring-secondary">
                        <table className="w-full border-separate border-spacing-0">
                            <thead>
                                <tr>
                                    <th scope="col" className={th}>
                                        Column in your file
                                    </th>
                                    <th scope="col" className={th}>
                                        Example
                                    </th>
                                    <th scope="col" className={cx(th, "w-64")}>
                                        Import as
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {file.headers.map((header, i) => {
                                    const sample = file.records.map((r) => (r[i] ?? "").trim()).find((v) => v !== "");
                                    const matched = !!mapping[i];
                                    return (
                                        <tr key={i} className="last:[&>*]:border-b-0">
                                            <th scope="row" className={cx(td, "text-left font-medium text-primary")}>
                                                <span className="flex items-center gap-2">
                                                    {matched ? (
                                                        <Check aria-hidden="true" className="size-4 shrink-0 stroke-[2.5px] text-fg-success-primary" />
                                                    ) : (
                                                        <Minus aria-hidden="true" className="size-4 shrink-0 text-fg-quaternary" />
                                                    )}
                                                    {header}
                                                    <span className="sr-only">{matched ? "(matched)" : "(not imported)"}</span>
                                                </span>
                                            </th>
                                            <td className={cx(td, "max-w-56 truncate text-tertiary")}>{sample ?? <span className="text-quaternary">Empty</span>}</td>
                                            <td className={td}>
                                                <NativeSelect
                                                    aria-label={`Import ${header} as`}
                                                    size="sm"
                                                    value={mapping[i] ?? ""}
                                                    onChange={(e) => {
                                                        const fieldId = e.target.value;
                                                        const next: Record<number, string> = {};
                                                        // A field can only come from one column: choosing it here frees it elsewhere.
                                                        for (const [k, v] of Object.entries(mapping)) if (v !== fieldId) next[Number(k)] = v;
                                                        if (fieldId) next[i] = fieldId;
                                                        else delete next[i];
                                                        setMapping(next);
                                                    }}
                                                    options={[{ label: "Don't import", value: "" }, ...fields.map((f) => ({ label: f.isRequired ? `${f.label} (required)` : f.label, value: f.id }))]}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    <div aria-live="polite">
                        {missing.length > 0 && (
                            <Alert color="error" variant="subtle" title={missing.length === 1 ? "One required field has no column" : `${missing.length} required fields have no column`}>
                                Choose a column for {missing.map((f) => f.label).join(", ")}.
                            </Alert>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Button variant="secondary" size="sm" iconLeading={ArrowLeft} onClick={reset}>
                            Choose another file
                        </Button>
                        <Button size="sm" isDisabled={missing.length > 0} onClick={() => setStep("review")}>
                            Check {noun.plural}
                        </Button>
                    </div>
                </div>
            )}

            {step === "review" && file && result && (
                <div className="flex flex-col gap-4">
                    <dl className="grid grid-cols-3 gap-3">
                        {[
                            { label: "In the file", value: file.records.length, tone: "text-primary" },
                            { label: "Ready to import", value: result.rows.length, tone: "text-primary" },
                            { label: "With problems", value: result.skipped, tone: result.skipped > 0 ? "text-error-primary" : "text-primary" },
                        ].map((s) => (
                            <div key={s.label} className="rounded-xl bg-primary p-4 ring-1 ring-secondary ring-inset">
                                <dt className="text-sm font-medium text-tertiary">{s.label}</dt>
                                <dd className={cx("mt-1 text-display-xs font-semibold tabular-nums", s.tone)}>{s.value.toLocaleString()}</dd>
                            </div>
                        ))}
                    </dl>

                    {result.errors.length === 0 ? (
                        <Alert color="success" variant="subtle" title={`All ${count(result.rows.length)} are ready to import`} />
                    ) : (
                        <>
                            <Alert
                                color="warning"
                                variant="subtle"
                                title={`${count(result.skipped)} ${result.skipped === 1 ? "has" : "have"} problems and will be skipped`}
                                actions={
                                    <Button variant="link" size="sm" iconLeading={Download} onClick={() => downloadReport(result)}>
                                        Download problem report
                                    </Button>
                                }
                            >
                                Import the rest now, or fix the file and upload it again. The report lists every problem with its row number.
                            </Alert>
                            <div className="overflow-auto rounded-xl ring-1 ring-secondary" style={{ maxHeight: 320 }}>
                                <table className="w-full border-separate border-spacing-0">
                                    <caption className="sr-only">Problems found in the file</caption>
                                    <thead>
                                        <tr>
                                            {["Row", "Column", "Value", "Problem"].map((h) => (
                                                <th key={h} scope="col" className={cx(th, "sticky top-0")}>
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {result.errors.slice(0, SHOWN_ERRORS).map((e, i) => (
                                            <tr key={i} className="last:[&>*]:border-b-0">
                                                <td className={cx(td, "w-16 text-tertiary tabular-nums")}>{e.row}</td>
                                                <td className={cx(td, "font-medium whitespace-nowrap text-primary")}>{e.column}</td>
                                                <td className={cx(td, "max-w-48 truncate text-tertiary")}>{e.value === "" ? <span className="text-quaternary">Empty</span> : e.value}</td>
                                                <td className={cx(td, "text-secondary")}>
                                                    <span className="flex items-start gap-1.5">
                                                        <CircleExclamationPoint aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-fg-error-primary" />
                                                        {e.message}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {result.errors.length > SHOWN_ERRORS && (
                                <p className="text-sm text-tertiary">
                                    Showing the first {SHOWN_ERRORS} of {result.errors.length.toLocaleString()} problems. Download the report to see them all.
                                </p>
                            )}
                        </>
                    )}

                    <div aria-live="assertive">
                        {importError && (
                            <Alert color="error" variant="subtle" title="The import didn't finish">
                                Nothing was changed. Check your connection and try again.
                            </Alert>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <Button variant="secondary" size="sm" iconLeading={ArrowLeft} isDisabled={isImporting} onClick={() => setStep("map")}>
                            Back
                        </Button>
                        <Button size="sm" isDisabled={result.rows.length === 0} isLoading={isImporting} isTextVisibleWhileLoading onClick={runImport}>
                            Import {count(result.rows.length)}
                        </Button>
                    </div>
                </div>
            )}

            {step === "done" && imported && (
                <div role="status" className="flex flex-col items-center gap-2 rounded-xl bg-secondary px-6 py-10 text-center">
                    <CircleCheck aria-hidden="true" className="size-8 text-fg-success-primary" />
                    <p className="text-lg font-semibold text-primary">{count(imported.rows.length)} imported</p>
                    <p className="text-sm text-tertiary">
                        {imported.skipped > 0 ? `${count(imported.skipped)} skipped because of problems. Fix them in the report and import that file.` : `From ${imported.fileName}.`}
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-3">
                        {imported.skipped > 0 && (
                            <Button variant="secondary" size="sm" iconLeading={Download} onClick={() => downloadReport(imported)}>
                                Download problem report
                            </Button>
                        )}
                        <Button variant="secondary" size="sm" onClick={reset}>
                            Import another file
                        </Button>
                        {onDone && (
                            <Button size="sm" onClick={onDone}>
                                Done
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
