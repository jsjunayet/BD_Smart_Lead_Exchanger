"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Plus, Trash2 } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

interface ScreenshotRequirementsEditorProps {
  value: string[];
  onChange: (lines: string[]) => void;
  maxScreenshots: number;
  resetKey?: string | number;
}

export default function ScreenshotRequirementsEditor({
  value,
  onChange,
  maxScreenshots,
  resetKey,
}: ScreenshotRequirementsEditorProps) {
  const [lines, setLines] = useState<string[]>(() =>
    value && value.length > 0 ? [...value] : [""]
  );
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const lastResetKeyRef = useRef<string | number | undefined>(resetKey);

  // Sync from parent when switching jobs or resetting form
  useEffect(() => {
    if (resetKey !== lastResetKeyRef.current) {
      lastResetKeyRef.current = resetKey;
      setLines(value && value.length > 0 ? [...value] : [""]);
      setHighlightedIndex(null);
      setFocusedIndex(null);
    }
  }, [resetKey, value]);

  const updateLines = (nextLines: string[]) => {
    setLines(nextLines);
    onChange(nextLines);
  };

  const focusLine = (idx: number) => {
    requestAnimationFrame(() => {
      inputRefs.current[idx]?.focus();
    });
  };

  const handleLineChange = (index: number, text: string) => {
    const next = [...lines];
    next[index] = text;
    updateLines(next);
  };

  const handleAddLine = (afterIndex?: number) => {
    if (lines.length >= maxScreenshots) {
      toast.error(
        `Maximum ${maxScreenshots} screenshot requirements allowed.`
      );
      return;
    }

    const insertAt =
      afterIndex !== undefined ? afterIndex + 1 : lines.length;
    const next = [...lines];
    next.splice(insertAt, 0, "");
    updateLines(next);
    setHighlightedIndex(insertAt);
    setFocusedIndex(insertAt);
    focusLine(insertAt);
  };

  const handleRemoveLine = (index: number) => {
    if (lines.length <= 1) {
      updateLines([""]);
      setHighlightedIndex(null);
      return;
    }

    const next = lines.filter((_, i) => i !== index);
    updateLines(next);

    if (highlightedIndex === index) {
      setHighlightedIndex(null);
    } else if (highlightedIndex !== null && highlightedIndex > index) {
      setHighlightedIndex(highlightedIndex - 1);
    }

    const nextFocus = Math.max(0, index - 1);
    setFocusedIndex(nextFocus);
    focusLine(nextFocus);
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleAddLine(index);
    } else if (
      e.key === "Backspace" &&
      lines[index] === "" &&
      lines.length > 1
    ) {
      e.preventDefault();
      handleRemoveLine(index);
    }
  };

  const handlePaste = (
    e: React.ClipboardEvent<HTMLInputElement>,
    index: number
  ) => {
    const pastedText = e.clipboardData.getData("text");
    if (!pastedText.includes("\n")) return;

    e.preventDefault();
    const pastedLines = pastedText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (pastedLines.length === 0) return;

    const availableSlots = maxScreenshots - (lines.length - 1);
    const acceptedLines = pastedLines.slice(0, Math.max(1, availableSlots));

    if (pastedLines.length > acceptedLines.length) {
      toast.warning(
        `Only ${maxScreenshots} screenshot requirements allowed. Extra lines were omitted.`
      );
    }

    const next = [...lines];
    next.splice(index, 1, ...acceptedLines);
    const trimmed = next.slice(0, maxScreenshots);
    updateLines(trimmed);

    const lastInsertedIndex = Math.min(
      index + acceptedLines.length - 1,
      trimmed.length - 1
    );
    setHighlightedIndex(lastInsertedIndex);
    setFocusedIndex(lastInsertedIndex);
    focusLine(lastInsertedIndex);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-muted-foreground">
          Press <kbd className="px-1.5 py-0.5 text-xs font-semibold bg-muted border rounded">Enter</kbd> to add a new highlighted screenshot requirement line.
        </span>
        <Badge
          variant={lines.length >= maxScreenshots ? "destructive" : "secondary"}
          className="text-xs"
        >
          {lines.length} / {maxScreenshots} Slots
        </Badge>
      </div>

      <div className="space-y-2.5">
        {lines.map((line, index) => {
          const isNew = highlightedIndex === index;
          const isFocused = focusedIndex === index;

          return (
            <div
              key={index}
              data-highlighted={isNew ? "true" : "false"}
              className={cn(
                "flex items-center gap-2.5 rounded-lg border-2 p-2.5 transition-all duration-200",
                isNew
                  ? "border-emerald-500 bg-emerald-50/90 ring-2 ring-emerald-200 shadow-sm"
                  : isFocused
                  ? "border-blue-500 bg-blue-50/60 ring-2 ring-blue-100"
                  : "border-slate-200 bg-slate-50/60 hover:border-blue-300"
              )}
            >
              <span
                className={cn(
                  "flex-shrink-0 px-2 py-1 rounded-md text-xs font-semibold border",
                  isNew
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : isFocused
                    ? "bg-blue-600 text-white border-blue-600"
                    : "bg-white text-slate-700 border-slate-300"
                )}
              >
                #{index + 1}
              </span>

              <Input
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                value={line}
                onChange={(e) => handleLineChange(index, e.target.value)}
                onFocus={() => setFocusedIndex(index)}
                onBlur={() => {
                  if (focusedIndex === index) setFocusedIndex(null);
                }}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onPaste={(e) => handlePaste(e, index)}
                placeholder={`Screenshot ${index + 1} requirement (press Enter for next line)`}
                className={cn(
                  "flex-1 bg-white transition-colors",
                  isNew
                    ? "border-emerald-400 focus-visible:ring-emerald-500"
                    : "border-slate-300"
                )}
              />

              {isNew && (
                <Badge className="bg-emerald-600 hover:bg-emerald-600 text-white text-[10px] flex-shrink-0">
                  New Line
                </Badge>
              )}

              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => handleRemoveLine(index)}
                title={
                  lines.length > 1
                    ? "Remove requirement line"
                    : "Clear requirement line"
                }
                className="text-muted-foreground hover:text-destructive flex-shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        })}
      </div>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={lines.length >= maxScreenshots}
        onClick={() => handleAddLine()}
        className="w-full border-dashed border-2 hover:border-emerald-500 hover:bg-emerald-50/50"
      >
        <Plus className="h-4 w-4 mr-1.5" />
        Add Screenshot Requirement ({lines.length}/{maxScreenshots})
      </Button>
    </div>
  );
}

