import { useState } from "react";
import { Position } from "reactflow";
import { BaseNode, createField } from "./BaseNode";

export const InputNode = ({ id, data }) => {
  const [currName, setCurrName] = useState(
    data?.inputName || id.replace("customInput-", "input_")
  );
  const [inputType, setInputType] = useState(data.inputType || "Text");

  const handles = [{ type: "source", position: Position.Right, id: "value" }];

  return (
    <BaseNode
      id={id}
      title="Input"
      icon="📥"
      handles={handles}
      accentColor="hsl(217 91% 60%)"
    >
      {createField("Name", currName, (e) => setCurrName(e.target.value))}
      {createField(
        "Type",
        inputType,
        (e) => setInputType(e.target.value),
        "select",
        ["Text", "File"]
      )}
    </BaseNode>
  );
};
