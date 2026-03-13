import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Check, Palette } from "lucide-react";
import { useState } from "react";

interface ColorPickerProps {
  selectedColor: string;
  onColorChange: (color: string) => void;
  showPreview?: boolean;
  className?: string;
}

const DEFAULT_COLORS = [
  "#3b82f6", // Blue
  "#10b981", // Green
  "#f59e0b", // Yellow
  "#ef4444", // Red
  "#8b5cf6", // Purple
  "#06b6d4", // Cyan
  "#f97316", // Orange
  "#84cc16", // Lime
  "#ec4899", // Pink
  "#6b7280", // Gray
];

const COLOR_NAMES: Record<string, string> = {
  "#3b82f6": "Ocean Blue",
  "#10b981": "Emerald Green",
  "#f59e0b": "Amber Gold",
  "#ef4444": "Coral Red",
  "#8b5cf6": "Violet Purple",
  "#06b6d4": "Turquoise",
  "#f97316": "Sunset Orange",
  "#84cc16": "Spring Lime",
  "#ec4899": "Rose Pink",
  "#6b7280": "Storm Gray",
};

// Calculate contrast ratio for accessibility
export const getContrastRatio = (bgColor: string) => {
  if(!bgColor) return "text-black";
  const hex = bgColor.replace("#", "");
  const r = parseInt(hex.substr(0, 2), 16);
  const g = parseInt(hex.substr(2, 2), 16);
  const b = parseInt(hex.substr(4, 2), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? "text-black" : "text-white";
};

export default function ColorPicker({
  selectedColor,
  onColorChange,
  showPreview = true,
  className,
}: ColorPickerProps) {
  const [customColor, setCustomColor] = useState(selectedColor);
  const [showCustomPicker, setShowCustomPicker] = useState(false);

  const handleColorSelect = (color: string) => {
    onColorChange(color);
    setCustomColor(color);
    setShowCustomPicker(false);
  };

  const handleCustomColorSubmit = () => {
    if (customColor && /^#[0-9A-Fa-f]{6}$/.test(customColor)) {
      onColorChange(customColor);
      setShowCustomPicker(false);
    }
  };

  const isColorSelected = (color: string) => selectedColor === color;

  return (
    <div className={cn("w-full flex p-0", className)}>
      <Card className="w-full border-0 shadow-none bg-transparent ">
        
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Palette className="h-4 w-4" />
            Chat Color Theme
          </CardTitle>
          <CardDescription className="text-xs">
            Choose your chat message color
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {/* Predefined Color Palette */}
          <div>
            <Label className="text-sm font-medium mb-3 block">
              Popular Colors
            </Label>
            <div className="grid grid-cols-5 gap-1.5">
              {DEFAULT_COLORS.map((color) => (
                <Button
                  type="button"
                  key={color}
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-7 w-full p-0 border-2 transition-all duration-200 hover:scale-105",
                    isColorSelected(color)
                      ? "border-primary ring-2 ring-primary ring-offset-2"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                  style={{ backgroundColor: color }}
                  onClick={() => handleColorSelect(color)}
                  data-testid={`color-option-${color}`}
                  title={COLOR_NAMES[color] || color}
                >
                  {isColorSelected(color) && (
                    <Check className={cn("h-4 w-4", getContrastRatio(color))} />
                  )}
                </Button>
              ))}
            </div>
          </div>
          {/* Custom Color Picker */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium">Custom Color</Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-sm"
                onClick={() => setShowCustomPicker(!showCustomPicker)}
                data-testid="toggle-custom-picker"
              >
                {showCustomPicker ? "Hide" : "Show"} Custom
              </Button>
            </div>

            {showCustomPicker && (
              <div className="space-y-3 p-3 border rounded-lg bg-gray-50 dark:bg-gray-900">
                <div className="flex gap-2">
                  <Input
                    type="color"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    className="w-12 h-10 p-1 rounded"
                    data-testid="color-input"
                  />
                  <Input
                    type="text"
                    value={customColor}
                    onChange={(e) => setCustomColor(e.target.value)}
                    placeholder="#3b82f6"
                    pattern="^#[0-9A-Fa-f]{6}$"
                    className="flex-1"
                    data-testid="hex-input"
                  />
                  <Button
                    type="button"
                    onClick={handleCustomColorSubmit}
                    disabled={
                      !customColor || !/^#[0-9A-Fa-f]{6}$/.test(customColor)
                    }
                    data-testid="apply-custom-color"
                  >
                    Apply
                  </Button>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Enter a hex color code (e.g., #3b82f6)
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      <Card className="w-full border-0 shadow-none bg-transparent">
        <CardContent className="space-y-3">
          {/* Live Preview */}
          <Badge variant="outline" className="text-xs justify-end">
            Selected: {COLOR_NAMES[selectedColor] || selectedColor}
          </Badge>
          {showPreview && (
            <div className="space-y-3">
              <div className="border rounded-lg p-4 space-y-2 bg-white dark:bg-gray-900">
                <div className="flex justify-end">
                  <div
                    className="max-w-xs rounded-lg px-3 py-1 text-sm"
                    style={{ backgroundColor: selectedColor }}
                    data-testid="chat-preview"
                  >
                    <p
                      className={cn(
                        "font-medium",
                        getContrastRatio(selectedColor)
                      )}
                    >
                      Your Name
                    </p>
                    <p className={cn("mt-1", getContrastRatio(selectedColor))}>
                      This is how your chat messages will appear to others!
                    </p>
                  </div>
                </div>
                <div className="flex justify-start">
                  <div className="max-w-xs rounded-lg px-3 py-1 text-sm bg-gray-100 dark:bg-gray-900">
                    <p className="font-medium text-gray-900 dark:text-gray-100">
                      Other User
                    </p>
                    <p className="mt-1 text-gray-700 dark:text-gray-300">
                      Other participants will see your messages with your chosen
                      color.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Accessibility Notice */}
          <div className="text-xs text-gray-600 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 p-2 rounded">
            💡 Tip: We ensure good contrast ratios for readability. Your color
            will be adjusted if needed.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
