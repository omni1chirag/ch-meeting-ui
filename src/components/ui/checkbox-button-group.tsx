import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ButtonGroup } from "./button-group";

type CheckboxButtonGroupProps = {
  value: boolean;
  onChange: (value: boolean) => void;
  onLabel?: string;
  offLabel?: string;
  disabled?: boolean;
  className?: string;
  label?: string;
};

export function CheckboxButtonGroup({
  value,
  onChange,
  onLabel = "On",
  offLabel = "Off",
  disabled,
  label,
  className,
}: CheckboxButtonGroupProps) {
  return (
    <div className="space-y-1">
      {label && (
        <label className="text-xs font-medium text-muted-foreground">
          {label}
        </label>
      )}
      <div>
        <ButtonGroup className={cn("inline-flex rounded-md border", className)}>
          <Button
            type="button"
            variant={value ? "default" : "outline"}
            disabled={disabled}
            onClick={() => onChange(true)}
          >
            {onLabel}
          </Button>

          <Button
            type="button"
            variant={!value ? "default" : "outline"}
            disabled={disabled}
            onClick={() => onChange(false)}
          >
            {offLabel}
          </Button>
        </ButtonGroup>
      </div>
    </div>
  );
}
