import { useState } from "react";
import { Position } from "reactflow";
import { BaseNode, createField } from "./BaseNode";

export const FilterNode = ({ id, data }) => {
  const [filterType, setFilterType] = useState(
    data?.filterType || "remove_empty"
  );

  const handles = [
    { type: "target", position: Position.Left, id: "input" },
    { type: "source", position: Position.Right, id: "output" },
  ];

  return (
    <BaseNode
      id={id}
      title="Filter"
      icon="🔍"
      handles={handles}
      accentColor="hsl(24 94% 50%)"
    >
      {createField(
        "Filter Type",
        filterType,
        (e) => setFilterType(e.target.value),
        "select",
        ["remove_empty", "remove_duplicates", "keep_numbers", "keep_text"]
      )}
    </BaseNode>
  );
};
