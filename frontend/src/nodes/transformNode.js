import { useState } from "react";
import { Position } from "reactflow";
import { BaseNode, createField } from "./BaseNode";

export const TransformNode = ({ id, data }) => {
  const [transform, setTransform] = useState(data?.transform || "uppercase");

  const handles = [
    { type: "target", position: Position.Left, id: "input" },
    { type: "source", position: Position.Right, id: "output" },
  ];

  return (
    <BaseNode
      id={id}
      title="Transform"
      icon="🔄"
      handles={handles}
      accentColor="hsl(168 76% 42%)"
    >
      {createField(
        "Type",
        transform,
        (e) => setTransform(e.target.value),
        "select",
        ["uppercase", "lowercase", "trim", "reverse"]
      )}
    </BaseNode>
  );
};
