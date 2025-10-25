import { Home } from "lucide-react";

type LayerNavigatorProps = {
  currentLayer: string;
  visitedLayers: string[];
  onNavigate: (layerId: string) => void;
};

export const LayerNavigator = ({
  currentLayer,
  visitedLayers,
  onNavigate,
}: LayerNavigatorProps) => {
  // Detect mobile
  const isMobile = window.innerWidth < 768;
  const buttonSize = isMobile ? 40 : 50;
  const iconSize = isMobile ? 16 : 20;
  const topPosition = isMobile ? 10 : 20;
  const leftPosition = isMobile ? 10 : 20;
  
  return (
    <div
      style={{
        position: "absolute",
        top: topPosition,
        left: leftPosition,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: isMobile ? "8px" : "12px",
        zIndex: 1000,
      }}
    >
      {/* 🏠 Home Button */}
      <button
        onClick={() => onNavigate(visitedLayers[0])}
        style={{
          padding: "0",
          background: "#1e1e1e",
          color: "white",
          border: "none",
          borderRadius: "50%",
          width: `${buttonSize}px`,
          height: `${buttonSize}px`,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = "scale(1.1)";
          e.currentTarget.style.boxShadow = "0 6px 16px rgba(0,0,0,0.5)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = "scale(1)";
          e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.4)";
        }}
      >
        <Home size={iconSize} />
      </button>

      {/* 🔵 Layer Bubble Navigation */}
      {visitedLayers.length > 1 && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isMobile ? "8px" : "10px",
            padding: isMobile ? "12px 10px" : "15px 12px",
            borderRadius: isMobile ? "20px" : "25px",
            background: "#1e1e1e",
            boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          }}
        >
          {visitedLayers.slice(1).map((layer, index) => {
            const isActive = layer === currentLayer;
            const bubbleSize = isMobile ? 12 : 16;
            return (
              <button
                key={layer}
                onClick={() => onNavigate(layer)}
                style={{
                  width: `${bubbleSize}px`,
                  height: `${bubbleSize}px`,
                  padding: "0",
                  borderRadius: "50%",
                  background: isActive ? "#4ade80" : "#6b7280",
                  border: "none",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  transform: isActive ? "scale(1.2)" : "scale(1)",
                  boxShadow: isActive 
                    ? "0 0 8px rgba(74, 222, 128, 0.6)" 
                    : "none",
                }}
                title={`Layer ${index + 2}`}
                onMouseEnter={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.transform = "scale(1.15)";
                    e.currentTarget.style.background = "#9ca3af";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.transform = "scale(1)";
                    e.currentTarget.style.background = "#6b7280";
                  }
                }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
