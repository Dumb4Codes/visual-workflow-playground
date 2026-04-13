import { Position } from "reactflow";
import { BaseNode } from "./BaseNode";

export const LLMNode = ({ id, data }) => {
  const handles = [
    {
      type: "target",
      position: Position.Left,
      id: "system",
      style: { top: "33%" },
    },
    {
      type: "target",
      position: Position.Left,
      id: "prompt",
      style: { top: "66%" },
    },
    { type: "source", position: Position.Right, id: "response" },
  ];

  return (
    <BaseNode
      id={id}
      title="LLM"
      icon="🤖"
      handles={handles}
      accentColor="hsl(262 83% 58%)"
    >
      <div className="rounded-lg bg-secondary/50 p-3 text-xs text-muted-foreground">
        <div className="mb-1 font-semibold text-primary">
          Large Language Model
        </div>
        <div className="text-[10px] opacity-75">
          Connect system prompt and user prompt inputs
        </div>
      </div>
    </BaseNode>
  );
};
