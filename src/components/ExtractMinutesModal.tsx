"use client";

import { useState } from "react";
import { X, Sparkles } from "lucide-react";
import { ActionItem } from "@/lib/types";
import { parseMinutes, sampleMinutes } from "@/lib/parse-minutes";

export default function ExtractMinutesModal({
  onClose,
  onExtract,
}: {
  onClose: () => void;
  onExtract: (items: ActionItem[]) => void;
}) {
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<ActionItem[]>([]);
  const [step, setStep] = useState<"input" | "preview">("input");

  const handleExtract = () => {
    setPreview(parseMinutes(text));
    setStep("preview");
  };

  const handleConfirm = () => {
    onExtract(preview);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="max-h-[80vh] w-[560px] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Sparkles size={20} /> Extract from Minutes
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          >
            <X size={20} />
          </button>
        </div>

        {step === "input" ? (
          <>
            <p className="mb-4 text-sm text-gray-500">
              Paste your meeting minutes below. Action items will be automatically
              extracted.
            </p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste meeting minutes here..."
              rows={12}
              className="mb-4 w-full resize-y rounded-lg border border-gray-200 p-3 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10"
            />
            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setText(sampleMinutes)}
                className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Load Sample
              </button>
              <button
                onClick={handleExtract}
                disabled={!text.trim()}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300"
              >
                <Sparkles size={16} /> Extract Actions
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="mb-4 text-sm text-gray-500">
              Found {preview.length} action item(s). Review and confirm:
            </p>
            <div className="mb-4 max-h-[300px] overflow-y-auto">
              {preview.map((item, i) => (
                <div
                  key={i}
                  className="mb-1.5 flex items-center justify-between rounded-lg border border-gray-100 px-3 py-2.5"
                >
                  <span className="text-sm font-medium">{item.title}</span>
                  <span className="rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600">
                    @{item.assignee}
                  </span>
                </div>
              ))}
              {preview.length === 0 && (
                <div className="py-6 text-center text-sm text-gray-400">
                  No action items found. Try formatting as bullet points with
                  assignees (e.g., &quot;- Task name - @Person&quot;)
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                onClick={() => setStep("input")}
                className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                Back
              </button>
              <button
                onClick={handleConfirm}
                disabled={preview.length === 0}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-gray-300"
              >
                Add {preview.length} Action(s)
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
