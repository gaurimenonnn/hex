"use client";

import React, { useState } from "react";
import { AVAILABILITY_DAYS, AVAILABILITY_HOURS } from "@/lib/gt-catalog";

export function AvailabilityGrid({
  mode,
  selectedSlots,
  availableSlots = [],
  bookedSlots = [],
  onChangeSlots,
  onPickSlot,
}: {
  mode: "edit" | "pick";
  selectedSlots: string[];
  availableSlots?: string[];
  bookedSlots?: string[];
  onChangeSlots?: (next: string[]) => void;
  onPickSlot?: (slot: string) => void;
}) {
  const [dragging, setDragging] = useState<"add" | "remove" | null>(null);

  const selectedSet = new Set(selectedSlots);
  const availableSet = new Set(availableSlots);
  const bookedSet = new Set(bookedSlots);

  function applyEdit(slotKey: string, action: "add" | "remove") {
    if (!onChangeSlots) return;
    if (action === "add" && !selectedSet.has(slotKey)) {
      onChangeSlots([...selectedSlots, slotKey]);
    } else if (action === "remove" && selectedSet.has(slotKey)) {
      onChangeSlots(selectedSlots.filter((s) => s !== slotKey));
    }
  }

  function handlePointerDown(slotKey: string) {
    if (mode === "edit") {
      const nextAction = selectedSet.has(slotKey) ? "remove" : "add";
      setDragging(nextAction);
      applyEdit(slotKey, nextAction);
    } else if (mode === "pick" && availableSet.has(slotKey) && onPickSlot) {
      onPickSlot(slotKey);
    }
  }

  function handlePointerEnter(slotKey: string) {
    if (mode === "edit" && dragging) {
      applyEdit(slotKey, dragging);
    }
  }

  return (
    <div
      className="select-none"
      onPointerUp={() => setDragging(null)}
      onPointerLeave={() => setDragging(null)}
    >
      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
        <div className="min-w-[440px]">
          {/* Day Headers */}
          <div className="grid grid-cols-8 gap-1 mb-1.5">
            <div className="text-[11px] font-medium text-[var(--text-secondary)] text-right pr-2">
              ET
            </div>
            {AVAILABILITY_DAYS.map((day) => (
              <div
                key={day}
                className="text-center text-xs font-semibold text-[var(--text-primary)]"
              >
                {day}
              </div>
            ))}
          </div>

          {/* Hour Rows */}
          <div className="space-y-1">
            {AVAILABILITY_HOURS.map((hour) => (
              <div key={hour} className="grid grid-cols-8 gap-1 items-center">
                <div className="text-[11px] font-medium text-[var(--text-secondary)] text-right pr-2">
                  {hour}
                </div>
                {AVAILABILITY_DAYS.map((day) => {
                  const slotKey = `${day} ${hour}`;
                  const isSelected = selectedSet.has(slotKey);
                  const isAvailable = availableSet.has(slotKey);
                  const isBooked = bookedSet.has(slotKey);

                  if (mode === "edit") {
                    return (
                      <button
                        key={slotKey}
                        type="button"
                        onPointerDown={() => handlePointerDown(slotKey)}
                        onPointerEnter={() => handlePointerEnter(slotKey)}
                        title={slotKey}
                        className={`h-6 rounded-md border text-[10px] transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#FBAC07] border-[#E59B00]"
                            : "bg-[var(--bg-card)] border-[var(--border-subtle)] hover:border-[#FBAC07]/70"
                        }`}
                      />
                    );
                  }

                  // mode === "pick"
                  return (
                    <button
                      key={slotKey}
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => handlePointerDown(slotKey)}
                      title={
                        isAvailable
                          ? isBooked
                            ? `${slotKey} (already has a booking, still open)`
                            : `${slotKey} (available)`
                          : "Unavailable"
                      }
                      className={`h-6 rounded-md border text-[10px] font-semibold transition-colors ${
                        isSelected
                          ? "bg-[#FBAC07] border-[#E59B00] text-[#111214] cursor-pointer"
                          : isAvailable
                            ? "bg-[#FBAC07]/20 border-[#FBAC07] hover:bg-[#FBAC07]/45 text-[var(--text-primary)] cursor-pointer"
                            : "bg-transparent border-[var(--border-subtle)]/40 opacity-35 cursor-not-allowed"
                      }`}
                    >
                      {isSelected ? "✓" : isBooked && isAvailable ? "•" : ""}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 mt-2 text-xs text-[var(--text-secondary)]">
        {mode === "edit" ? (
          <span>Click or drag across times to paint your availability.</span>
        ) : (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#FBAC07]/20 border border-[#FBAC07]" />
              Poster available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-[#FBAC07]" />
              Your picked time
            </span>
          </div>
        )}
        <span className="font-medium text-[var(--text-primary)]">
          {mode === "edit"
            ? `${selectedSlots.length} slots selected`
            : selectedSlots[0]
              ? `Selected: ${selectedSlots[0]}`
              : "Click a highlighted slot"}
        </span>
      </div>
    </div>
  );
}
