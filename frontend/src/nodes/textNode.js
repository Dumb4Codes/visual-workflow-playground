import { useState, useEffect, useRef } from "react";
import { Position } from "reactflow";
import { BaseNode } from "./BaseNode";

export const TextNode = ({ id, data }) => {
  const [currText, setCurrText] = useState(data?.text || "{{input}}");
  const [variables, setVariables] = useState([]);
  const textareaRef = useRef(null);

  useEffect(() => {
    const variablePattern = /\{\{(\w+)\}\}/g;
    const matches = [...currText.matchAll(variablePattern)];
    const uniqueVars = [...new Set(matches.map((match) => match[1]))];
    setVariables(uniqueVars);
  }, [currText]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height =
        textareaRef.current.scrollHeight + "px";
    }
  }, [currText]);

  const dynamicHandles = variables.map((varName, idx) => ({
    type: "target",
    position: Position.Left,
    id: varName,
    style: { top: `${((idx + 1) * 100) / (variables.length + 1)}%` },
  }));

  const handles = [
    ...dynamicHandles,
    { type: "source", position: Position.Right, id: "output" },
  ];

  // Calculate dynamic width based on content
  const lines = currText.split("\n");
  const maxLineLength = Math.max(...lines.map((line) => line.length), 10);
  const dynamicWidth = Math.min(Math.max(220, maxLineLength * 8), 500);

  return (
    <BaseNode
      id={id}
      title="Text"
      icon="📝"
      handles={handles}
      accentColor="hsl(38 92% 50%)"
      style={{ width: dynamicWidth }}
    >
      <label className="block">
        <span className="mb-1 block text-xs font-medium text-muted-foreground">
          Content
        </span>
        <textarea
          ref={textareaRef}
          value={currText}
          onChange={(e) => setCurrText(e.target.value)}
          placeholder="Enter text with {{variables}}..."
          className="w-full min-h-[80px] rounded-lg border border-border bg-secondary px-3 py-2 text-sm text-foreground font-mono transition-all focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none overflow-hidden"
          style={{ height: "auto" }}
        />
      </label>
      {variables.length > 0 && (
        <div className="rounded-lg bg-primary/10 px-3 py-2 text-[10px] text-primary">
          <span className="font-semibold">Variables:</span>{" "}
          {variables.map((v) => `{{${v}}}`).join(", ")}
        </div>
      )}
    </BaseNode>
  );
};
