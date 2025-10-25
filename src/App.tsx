import { useState } from "react";
import "./App.css";
import { CanvasLayer } from "./components/CanvasLayer";
import ImportedData from "./data/data.json";

function App() {
  const data = ImportedData;
  const [currentLayer, setCurrentLayer] = useState("root");
  const [visitedLayers, setVisitedLayers] = useState<string[]>(["root"]);
  // Initialize with root layer's color from data
  const rootColor = data.layers.find((l: any) => l.id === "root")?.color || "#1f2937";
  const [bgColor, setBgColor] = useState(rootColor);

  return (
    <div 
      style={{ 
        backgroundColor: bgColor,
        transition: "background-color 1s ease",
        width: "100vw",
        height: "100vh",
        margin: 0,
        padding: 0,
        overflow: "hidden",
      }}
    >
      <CanvasLayer
        data={data}
        currentLayer={currentLayer}
        setCurrentLayer={setCurrentLayer}
        visitedLayers={visitedLayers}
        setVisitedLayers={setVisitedLayers}
        bgColor={bgColor}
        setBgColor={setBgColor}
      />
    </div>
  );
}

export default App;
