import * as Select from "@radix-ui/react-select";
import { ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils"; // if you already have cn utility

export type SelectOption = {
  label: string;
  value: string;
};

interface CommonSelectProps {
  label?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onChange: (value: string) => void;
  className?: string;
  mandatory?: boolean;
}

export function CommonSelect({
  label,
  placeholder = "Select option",
  options,
  value,
  onChange,
  className,
  mandatory = false,
}: CommonSelectProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="text-xs font-medium text-muted-foreground">
          {label}
          {mandatory && <span className="text-red-500"> *</span>}
        </label>
      )}

      <Select.Root value={value} onValueChange={onChange}>
        <Select.Trigger
          className={cn(
            "flex h-9 w-full items-center justify-between rounded-md border border-input bg-background px-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring",
            className
          )}
        >
          <Select.Value placeholder={placeholder} />
          <Select.Icon>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </Select.Icon>
        </Select.Trigger>

        <Select.Portal>
          <Select.Content
            position="popper"
            className="z-50 overflow-hidden rounded-md border bg-popover shadow-md animate-in fade-in-0 zoom-in-95"
          >
            <Select.Viewport className="p-1">
              {options.map((option) => (
                <Select.Item
                  key={option.value}
                  value={option.value}
                  className="relative flex cursor-pointer select-none items-center rounded-sm px-8 py-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground"
                >
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator className="absolute left-2">
                    <Check className="h-4 w-4" />
                  </Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
