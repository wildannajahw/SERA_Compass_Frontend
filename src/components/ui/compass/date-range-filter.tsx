"use client";

import { useState } from "react";
import { getLocalTimeZone, today } from "@internationalized/date";
import { useControlledState } from "@react-stately/utils";
import { Calendar, ChevronDown } from "@/components/ui/icons";
import { useDateFormatter } from "react-aria";
import type { DateValue } from "react-aria-components";
import { useLocale } from "react-aria-components";
import { DateRangePicker } from "@/components/ui/application/date-picker/date-range-picker";
import type { DateRangePreset } from "@/components/ui/application/date-picker/date-range-presets";
import { defaultDateRangePresets } from "@/components/ui/application/date-picker/date-range-presets";
import { Button } from "@/components/ui/base/buttons/button";
import { Dropdown } from "@/components/ui/base/dropdown/dropdown";
import { cx } from "@/utils/cx";

export interface DateRange {
    start: DateValue;
    end: DateValue;
}

export interface DateRangeFilterProps {
    /** The selected range, or null for no date filter (controlled). */
    value?: DateRange | null;
    /** The range on first render (uncontrolled). Use `dateRangePresets.last30Days.getRange(...)` to start on a preset. */
    defaultValue?: DateRange | null;
    /** Called with the new range and the id of the preset that produced it (null for a custom range or no filter). */
    onChange?: (range: DateRange | null, presetId: string | null) => void;
    /** The shortcuts to offer. Default `defaultDateRangePresets`. */
    presets?: DateRangePreset[];
    /** What the dates mean, shown before the choice: "Issued", "Created". Default "Date". */
    label?: string;
    /** Label for the "no date filter" choice. Default "All time". Pass null to require a range. */
    allTimeLabel?: string | null;
    /** Offers "Custom range", which shows a calendar next to the button. Default true. */
    allowsCustomRange?: boolean;
    /** Size of the button. `sm` in toolbars and filter bars, `md` in forms. */
    size?: "sm" | "md";
    className?: string;
}

const ALL = "__all";
const CUSTOM = "__custom";

/**
 * A date filter for lists and reports: one button with quick ranges ("Last 30 days", "This quarter") and a calendar
 * for anything else. Ranges are worked out from today's date each time one is chosen.
 */
export const DateRangeFilter = ({
    value: valueProp,
    defaultValue,
    onChange,
    presets = defaultDateRangePresets,
    label = "Date",
    allTimeLabel = "All time",
    allowsCustomRange = true,
    size = "sm",
    className,
}: DateRangeFilterProps) => {
    const { locale } = useLocale();
    const formatter = useDateFormatter({ day: "numeric", month: "short", year: "numeric" });
    const [value, setValue] = useControlledState<DateRange | null>(valueProp, defaultValue ?? null, onChange);
    const [customChosen, setCustomChosen] = useState(false);

    const now = today(getLocalTimeZone());
    const matched = value
        ? presets.find((p) => {
              const r = p.getRange(now, locale);
              return r.start.compare(value.start) === 0 && r.end.compare(value.end) === 0;
          })
        : undefined;
    const isCustom = allowsCustomRange && (customChosen || (!!value && !matched));
    const selected = isCustom ? CUSTOM : matched ? matched.id : ALL;
    const summary = isCustom
        ? "Custom range"
        : matched
          ? matched.label
          : value
            ? `${formatter.format(value.start.toDate(getLocalTimeZone()))} – ${formatter.format(value.end.toDate(getLocalTimeZone()))}`
            : (allTimeLabel ?? "Choose");

    return (
        <div className={cx("flex flex-wrap items-center gap-2", className)}>
            <Dropdown.Root>
                <Button size={size} variant="secondary" iconLeading={Calendar} iconTrailing={ChevronDown}>
                    <span className="font-medium text-tertiary">{label}: </span>
                    {summary}
                </Button>
                <Dropdown.Popover placement="bottom left" className="w-56">
                    <Dropdown.Menu
                        aria-label={`${label} range`}
                        selectionMode="single"
                        disallowEmptySelection
                        selectedKeys={[selected]}
                        onSelectionChange={(keys) => {
                            if (keys === "all") return;
                            const key = String([...keys][0]);
                            if (key === CUSTOM) return setCustomChosen(true);
                            setCustomChosen(false);
                            if (key === ALL) return setValue(null, null);
                            const preset = presets.find((p) => p.id === key);
                            if (preset) setValue(preset.getRange(today(getLocalTimeZone()), locale), preset.id);
                        }}
                    >
                        {allTimeLabel !== null && <Dropdown.Item id={ALL} label={allTimeLabel} />}
                        {presets.map((p) => (
                            <Dropdown.Item key={p.id} id={p.id} label={p.label} />
                        ))}
                        {allowsCustomRange && <Dropdown.Separator />}
                        {allowsCustomRange && <Dropdown.Item id={CUSTOM} label="Custom range" />}
                    </Dropdown.Menu>
                </Dropdown.Popover>
            </Dropdown.Root>
            {isCustom && <DateRangePicker aria-label={`${label}: custom range`} size={size} presets={presets} value={value} onChange={(range) => setValue(range ?? null, null)} />}
        </div>
    );
};
