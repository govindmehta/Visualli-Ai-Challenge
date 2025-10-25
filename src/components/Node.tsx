import { Circle, Text } from "react-konva";

type NodeProps = {
  node: any;
  layer: any;
  onClick: (node: any) => void;
  isTargeted?: boolean;
  fadeAmount?: number; // 0 = fully visible, 1 = fully faded
};

export const Node = ({ node, layer, onClick, isTargeted = false, fadeAmount = 0 }: NodeProps) => {
  const hasChild = !!node.child;
  
  // Calculate opacity based on fade amount
  // When targeted and fading, opacity decreases from 1 to 0
  const nodeOpacity = isTargeted ? 1 - fadeAmount : 1;

  // Responsive adjustments based on node radius (already scaled for device)
  const isMobileSize = node.radius < 60;
  const strokeWidth = isMobileSize ? 3 : 5;
  const shadowBlur = isMobileSize ? 8 : 10;
  
  // Adjust font size to fit inside circle - smaller for better fitting
  const fontSize = isMobileSize ? 11 : 14;
  
  // Text should fit within the circle with some padding
  const textWidth = node.radius * 1.6; // Slightly less than diameter for padding

  return (
    <>
      <Circle
        x={node.x}
        y={node.y}
        radius={node.radius}
        fill={node.color}
        stroke={layer.color}
        strokeWidth={strokeWidth}
        opacity={nodeOpacity}
        onClick={() => hasChild && onClick(node)}
        onTap={() => hasChild && onClick(node)}
        onMouseEnter={(e) => {
          const container = e.target.getStage()?.container();
          if (container && hasChild) {
            container.style.cursor = "pointer";
          }
        }}
        onMouseLeave={(e) => {
          const container = e.target.getStage()?.container();
          if (container) {
            container.style.cursor = "default";
          }
        }}
        shadowBlur={shadowBlur}
        shadowOpacity={0.3}
        shadowColor="black"
      />
      <Text
        text={node.label}
        x={node.x - textWidth / 2}
        y={node.y - fontSize / 2}
        align="center"
        verticalAlign="middle"
        fontSize={fontSize}
        fontStyle="bold"
        fill="#000"
        width={textWidth}
        wrap="word"
        ellipsis={true}
        opacity={nodeOpacity}
        listening={false}
      />
    </>
  );
};
