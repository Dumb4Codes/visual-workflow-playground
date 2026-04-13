// App.js
import { useState } from "react";
import { PipelineToolbar } from "./toolbar";
import { PipelineUI }      from "./ui";
import { SavedSidebar }    from "./sidebar";
import { ToastContainer }  from "./toast";

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        width: "100vw",
        overflow: "hidden",
        background: "hsl(240 10% 4%)",
      }}
    >
      {/* Top toolbar */}
      <PipelineToolbar onOpenSidebar={() => setSidebarOpen(true)} />

      {/* Canvas (takes remaining space) */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <PipelineUI />
      </div>

      {/* Slide-in sidebar */}
      <SavedSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  );
}

export default App;
