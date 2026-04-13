export const DraggableNode = ({ type, label, icon, color }) => {
  const onDragStart = (event, nodeType) => {
    const appData = { nodeType };
    event.currentTarget.style.cursor = "grabbing";
    event.dataTransfer.setData(
      "application/reactflow",
      JSON.stringify(appData)
    );
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div
      className="group cursor-grab select-none"
      onDragStart={(event) => onDragStart(event, type)}
      onDragEnd={(event) => (event.currentTarget.style.cursor = "grab")}
      draggable
    >
      <div
        className="flex min-w-[100px] items-center gap-1.5 rounded-lg border-2 px-3 py-1.5 transition-all duration-300 group-hover:-translate-y-1 group-hover:scale-105"
        style={{
          background:
            "linear-gradient(135deg, hsl(240 10% 12%) 0%, hsl(240 10% 8%) 100%)",
          borderColor: color,
          boxShadow: `0 2px 10px ${color}22`,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = `0 4px 20px ${color}44`;
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = `0 2px 10px ${color}22`;
        }}
      >
        <span className="text-sm">{icon}</span>
        <span className="text-xs font-semibold text-foreground">{label}</span>
      </div>
    </div>
  );
};
