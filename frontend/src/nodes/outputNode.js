import { useState } from "react";
import { Position } from "reactflow";
import { BaseNode, createField } from "./BaseNode";

export const OutputNode = ({ id, data }) => {
  const [currName, setCurrName] = useState(
    data?.outputName || id.replace("customOutput-", "output_")
  );
  const [outputType, setOutputType] = useState(data.outputType || "Text");

  const handles = [{ type: "target", position: Position.Left, id: "value" }];

  return (
    <BaseNode
      id={id}
      title="Output"
      icon="📤"
      handles={handles}
      accentColor="hsl(160 84% 39%)"
    >
      {createField("Name", currName, (e) => setCurrName(e.target.value))}
      {createField(
        "Type",
        outputType,
        (e) => setOutputType(e.target.value),
        "select",
        ["Text", "Image"]
      )}
    </BaseNode>
  );
};
