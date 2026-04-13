import { useState } from "react";
import { Position } from "reactflow";
import { BaseNode, createField } from "./BaseNode";

export const DelayNode = ({ id, data }) => {
  const [duration, setDuration] = useState(data?.duration || "1000");

  const handles = [
    { type: "target", position: Position.Left, id: "input" },
    { type: "source", position: Position.Right, id: "output" },
  ];

  return (
    <BaseNode
      id={id}
      title="Delay"
      icon="⏱️"
      handles={handles}
      accentColor="hsl(0 72% 51%)"
    >
      {createField(
        "Duration (ms)",
        duration,
        (e) => setDuration(e.target.value),
        "number"
      )}
    </BaseNode>
  );
};
