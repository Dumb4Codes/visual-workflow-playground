import { useState } from "react";
import { Position } from "reactflow";
import { BaseNode, createField } from "./BaseNode";

export const ConditionalNode = ({ id, data }) => {
  const [condition, setCondition] = useState(data?.condition || "equals");

  const handles = [
    { type: "target", position: Position.Left, id: "input" },
    {
      type: "source",
      position: Position.Right,
      id: "true",
      style: { top: "40%" },
    },
    {
      type: "source",
      position: Position.Right,
      id: "false",
      style: { top: "60%" },
    },
  ];

  return (
    <BaseNode
      id={id}
      title="Conditional"
      icon="🔀"
      handles={handles}
      accentColor="hsl(187 85% 53%)"
    >
      {createField(
        "Condition",
        condition,
        (e) => setCondition(e.target.value),
        "select",
        ["equals", "contains", "greater than", "less than"]
      )}
    </BaseNode>
  );
};
