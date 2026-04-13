import { useState } from "react";
import { Position } from "reactflow";
import { BaseNode, createField } from "./BaseNode";

export const MathNode = ({ id, data }) => {
  const [operation, setOperation] = useState(data?.operation || "add");

  const handles = [
    {
      type: "target",
      position: Position.Left,
      id: "a",
      style: { top: "33%" },
    },
    {
      type: "target",
      position: Position.Left,
      id: "b",
      style: { top: "66%" },
    },
    { type: "source", position: Position.Right, id: "result" },
  ];

  return (
    <BaseNode
      id={id}
      title="Math"
      icon="➕"
      handles={handles}
      accentColor="hsl(330 81% 60%)"
    >
      {createField(
        "Operation",
        operation,
        (e) => setOperation(e.target.value),
        "select",
        ["add", "subtract", "multiply", "divide"]
      )}
    </BaseNode>
  );
};
