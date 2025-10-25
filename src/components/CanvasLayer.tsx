import { Layer, Stage } from "react-konva";
import { useEffect, useRef, useState } from "react";
import { Node } from "./Node";
//@ts-ignore
import { zoomIn, zoomOut, smoothLayerTransition } from "../utils/gsapAnimations";
import { LayerNavigator } from "./LayerNavigator.tsx";

type CanvasProps = {
  data: any;
  currentLayer: string;
  setCurrentLayer: (layerId: string) => void;
  visitedLayers: string[];
  setVisitedLayers: (layers: string[]) => void;
  bgColor: string;
  setBgColor: (color: string) => void;
};

export const CanvasLayer = ({
  data,
  currentLayer,
  setCurrentLayer,
  visitedLayers,
  setVisitedLayers,
  setBgColor,
}: CanvasProps) => {
  const { layers } = data;
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<any>(null);
  const [stageWidth, setStageWidth] = useState(800);
  const [stageHeight, setStageHeight] = useState(600);
  const [isAnimating, setIsAnimating] = useState(false);
  const [scale, setScale] = useState(1);
  const [targetNodeForZoom, setTargetNodeForZoom] = useState<any>(null);
  const [transitionProgress, setTransitionProgress] = useState(0); // 0 = current layer, 1 = next layer
  const [nextLayerData, setNextLayerData] = useState<any>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [lastTouchDistance, setLastTouchDistance] = useState<number | null>(null);
  const [isZoomingOut, setIsZoomingOut] = useState(false);
  const [parentLayerBeingTransitionedTo, setParentLayerBeingTransitionedTo] = useState<string | null>(null);
  const [parentNodePosition, setParentNodePosition] = useState<{ x: number; y: number } | null>(null);
  
  // Zoom thresholds for continuous zoom with transition
  const ZOOM_TRANSITION_START = 3; // When to start showing next layer
  const ZOOM_TRANSITION_COMPLETE = 3.7; // When to fully switch to next layer 
  const ZOOM_OUT_TRANSITION_START = 0.8; // When to start showing parent layer 
  const ZOOM_OUT_TRANSITION_COMPLETE = 0.6; // When to fully switch to parent
  const ZOOM_SPEED = 0.04; // How fast to zoom per scroll
  const MIN_ZOOM = 0.5; // Allow zooming out further to trigger parent transition
  const MAX_ZOOM = 5.0;


  //For setting the canvas height and width according to the device
  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        setStageWidth(containerRef.current.offsetWidth);
        setStageHeight(window.innerHeight);
      }
      
      // Detect device type
      const width = window.innerWidth;
      setIsMobile(width < 768);
      setIsTablet(width >= 768 && width < 1024);
    };

    updateDimensions();

    const handleResize = () => {
      updateDimensions();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Reset scale when layer changes
  useEffect(() => {
    setScale(1);
    setTargetNodeForZoom(null);
    setTransitionProgress(0);
    setNextLayerData(null);
    setIsTransitioning(false);
    setIsZoomingOut(false);
    setParentLayerBeingTransitionedTo(null);
    setParentNodePosition(null);
  }, [currentLayer]);

  // Transition to child layer with animation
  const transitionToChild = (node: any, nodePosition?: { x: number; y: number }) => {
    if (!node.child || isAnimating) return;
    
    setIsAnimating(true);
    const newColor = node.color;
    const newLayer = node.child;

    // Store the node position for future zoom out
    if (nodePosition) {
      setParentNodePosition(nodePosition);
    }

    zoomIn({
      stageRef,
      nodePosition,
      onMidTransition: () => {
        setBgColor(newColor);
        setCurrentLayer(newLayer);

        // Add new layer to visited path
        const existingIndex = visitedLayers.indexOf(newLayer);
        if (existingIndex === -1) {
          setVisitedLayers([...visitedLayers, newLayer]);
        } else {
          setVisitedLayers(visitedLayers.slice(0, existingIndex + 1));
        }
      },
      onComplete: () => {
        setIsAnimating(false);
      },
    });
  };

  // Transition to parent layer with animation
  const transitionToParent = () => {
    if (isAnimating || isTransitioning) return;
    
    const currentIndex = visitedLayers.indexOf(currentLayer);
    if (currentIndex <= 0) return; // Already at root

    setIsAnimating(true);
    const parentLayer = visitedLayers[currentIndex - 1];
    const parentData = layers.find((l: any) => l.id === parentLayer);
    
    if (!parentData) {
      setIsAnimating(false);
      return;
    }

    // Find the parent node that links to current layer (if we don't have stored position)
    let nodePos = parentNodePosition;
    if (!nodePos) {
      const centerX = stageWidth / 2;
      const centerY = stageHeight / 2;
      let radiusFactor = 0.25;
      if (isMobile) radiusFactor = 0.28;
      else if (isTablet) radiusFactor = 0.26;
      const radius = Math.min(stageWidth, stageHeight) * radiusFactor;
      const parentNodes = arrangeNodesInCircle(parentData.nodes, centerX, centerY, radius);
      
      // Find the node in parent that links to current layer
      const linkingNode = parentNodes.find((n: any) => n.child === currentLayer);
      if (linkingNode) {
        nodePos = { x: linkingNode.x, y: linkingNode.y };
      }
    }

    zoomOut({
      stageRef,
      nodePosition: nodePos || undefined,
      onMidTransition: () => {
        setCurrentLayer(parentLayer);
        setBgColor(parentData.color || "#3f83f8");
        setVisitedLayers(visitedLayers.slice(0, currentIndex));
        setParentNodePosition(null);
      },
      onComplete: () => {
        setIsAnimating(false);
      },
    });
  };

  // Click handler - directly zoom into child
  const handleNodeClick = (node: any) => {
    if (!node.child || isAnimating || isTransitioning) return;
    transitionToChild(node, { x: node.x, y: node.y });
  };

  // Navigate via LayerNavigator bubbles
  const handleLayerNavigate = (targetLayer: string) => {
    if (targetLayer === currentLayer || isAnimating || isTransitioning) return;
    
    setIsAnimating(true);
    const targetData = layers.find((l: any) => l.id === targetLayer);
    if (!targetData) {
      setIsAnimating(false);
      return;
    }

    smoothLayerTransition({
      stageRef,
      onMidTransition: () => {
        setCurrentLayer(targetLayer);
        setBgColor(targetData.color || "#3f83f8");
        
        // Truncate visited path to the target layer
        const index = visitedLayers.indexOf(targetLayer);
        if (index !== -1) {
          setVisitedLayers(visitedLayers.slice(0, index + 1));
        }
      },
      onComplete: () => {
        setIsAnimating(false);
        setScale(1);
      },
    });
  };

  // Arrange nodes in a circle / grouping of nodes
  const arrangeNodesInCircle = (nodes: any[], centerX: number, centerY: number, radius: number) => {
    return nodes.map((node: any, i: number) => {
      const angle = (i / nodes.length) * 2 * Math.PI - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      
      let scaledRadius = node.radius;
      if (isMobile) {
        scaledRadius = node.radius * 0.7;
      } else if (isTablet) {
        scaledRadius = node.radius * 0.85;
      }
      
      return { ...node, x, y, radius: scaledRadius };
    });
  };

  // Mouse wheel handler for continuous zoom-controlled transition
  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    if (isAnimating) return; // Only block GSAP animations, not continuous transitions

    const stage = stageRef.current;
    if (!stage) return;

    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const currentLayerData = layers.find((l: any) => l.id === currentLayer);
    if (!currentLayerData) return;

    const centerX = stageWidth / 2;
    const centerY = stageHeight / 2;
    
    let radiusFactor = 0.25;
    if (isMobile) radiusFactor = 0.28;
    else if (isTablet) radiusFactor = 0.26;
    
    const radius = Math.min(stageWidth, stageHeight) * radiusFactor;
    const arrangedNodes = arrangeNodesInCircle(currentLayerData.nodes, centerX, centerY, radius);

    const zoomingIn = e.evt.deltaY < 0;
    const currentIndex = visitedLayers.indexOf(currentLayer);
    const canZoomToParent = currentIndex > 0;
    
    let closestNode = targetNodeForZoom;
    
    if (!closestNode || scale === 1) {
      let minDistance = Infinity;
      for (const node of arrangedNodes) {
        if (!node.child) continue;
        const dx = pointer.x - node.x;
        const dy = pointer.y - node.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance < minDistance) {
          minDistance = distance;
          closestNode = node;
        }
      }
    }

    if (zoomingIn) {
      // Scrolling up = zoom in to child
      if (closestNode?.child) {
        const newScale = Math.min(scale + ZOOM_SPEED, MAX_ZOOM);
        setScale(newScale);
        
        if (!targetNodeForZoom) setTargetNodeForZoom(closestNode);

        if (newScale >= ZOOM_TRANSITION_START && !isTransitioning) {
          setIsTransitioning(true);
          setIsZoomingOut(false);
          const childLayerData = layers.find((l: any) => l.id === closestNode.child);
          setNextLayerData(childLayerData);
          
          // Store parent node position for future zoom out
          setParentNodePosition({ x: closestNode.x, y: closestNode.y });
          
          // Update background and navigation immediately when transition starts
          setBgColor(closestNode.color);
          const existingIndex = visitedLayers.indexOf(closestNode.child);
          if (existingIndex === -1) {
            setVisitedLayers([...visitedLayers, closestNode.child]);
          } else {
            setVisitedLayers(visitedLayers.slice(0, existingIndex + 1));
          }
        }

        if (newScale >= ZOOM_TRANSITION_START) {
          const progress = Math.min(
            (newScale - ZOOM_TRANSITION_START) / (ZOOM_TRANSITION_COMPLETE - ZOOM_TRANSITION_START),
            1
          );
          setTransitionProgress(progress);

          if (newScale >= ZOOM_TRANSITION_COMPLETE) {
            completeZoomIn(closestNode);
          }
        }
      } else {
        // No child node available - just zoom in a bit but don't transition
        setScale(Math.min(scale + ZOOM_SPEED, ZOOM_TRANSITION_START - 0.1));
      }
    } else {
      // Scrolling down = zoom out
      const newScale = Math.max(scale - ZOOM_SPEED, MIN_ZOOM);
      
      // If currently in a zoom-in transition and scrolling back
      if (isTransitioning && !isZoomingOut && scale >= ZOOM_TRANSITION_START) {
        setScale(newScale);
        
        if (newScale < ZOOM_TRANSITION_START) {
          // Cancel the zoom-in transition
          setIsTransitioning(false);
          setNextLayerData(null);
          setTransitionProgress(0);
          
          // Restore current layer's background
          const currentLayerData = layers.find((l: any) => l.id === currentLayer);
          if (currentLayerData) {
            setBgColor(currentLayerData.color || "#3f83f8");
          }
          
          // Remove the child layer from visited if it was added during transition
          const lastVisited = visitedLayers[visitedLayers.length - 1];
          if (lastVisited !== currentLayer) {
            setVisitedLayers(visitedLayers.slice(0, -1));
          }
        } else {
          // Update transition progress while scrolling back
          const progress = Math.min(
            (newScale - ZOOM_TRANSITION_START) / (ZOOM_TRANSITION_COMPLETE - ZOOM_TRANSITION_START),
            1
          );
          setTransitionProgress(progress);
        }
        return;
      }
      
      // If currently in zoom-out transition and scrolling back up
      if (isTransitioning && isZoomingOut) {
        setScale(newScale);
        
        if (newScale > ZOOM_OUT_TRANSITION_START) {
          // Cancel the zoom-out transition (scrolled back above threshold)
          setIsTransitioning(false);
          setIsZoomingOut(false);
          setNextLayerData(null);
          setTransitionProgress(0);
          setParentLayerBeingTransitionedTo(null);
          
          // Restore current layer's background
          const currentLayerData = layers.find((l: any) => l.id === currentLayer);
          if (currentLayerData) {
            setBgColor(currentLayerData.color || "#3f83f8");
          }
        } else if (newScale <= ZOOM_OUT_TRANSITION_START && newScale > ZOOM_OUT_TRANSITION_COMPLETE) {
          // Update transition progress while zooming out
          // Progress goes from 0 to 1 as scale goes from ZOOM_OUT_TRANSITION_START down to ZOOM_OUT_TRANSITION_COMPLETE
          const progress = Math.min(
            (ZOOM_OUT_TRANSITION_START - newScale) / (ZOOM_OUT_TRANSITION_START - ZOOM_OUT_TRANSITION_COMPLETE),
            1
          );
          setTransitionProgress(progress);
        } else if (newScale <= ZOOM_OUT_TRANSITION_COMPLETE) {
          // Reached completion threshold
          completeZoomOut();
        }
        return;
      }
      
      // Normal zoom out (not transitioning)
      if (!isTransitioning) {
        setScale(newScale);
        
        // Start transition to parent layer when zooming out past threshold
        if (canZoomToParent && newScale <= ZOOM_OUT_TRANSITION_START) {
          setIsTransitioning(true);
          setIsZoomingOut(true);
          const parentLayer = visitedLayers[currentIndex - 1];
          setParentLayerBeingTransitionedTo(parentLayer);
          const parentLayerData = layers.find((l: any) => l.id === parentLayer);
          setNextLayerData(parentLayerData);
          
          // Find and store the parent node position if not already stored
          if (!parentNodePosition && parentLayerData) {
            const parentNodes = arrangeNodesInCircle(parentLayerData.nodes, centerX, centerY, radius);
            const linkingNode = parentNodes.find((n: any) => n.child === currentLayer);
            if (linkingNode) {
              setParentNodePosition({ x: linkingNode.x, y: linkingNode.y });
            }
          }
          
          // Update background color for visual feedback
          if (parentLayerData) {
            setBgColor(parentLayerData.color || "#3f83f8");
          }
          
          // Calculate initial progress based on current scale
          const progress = Math.min(
            (ZOOM_OUT_TRANSITION_START - newScale) / (ZOOM_OUT_TRANSITION_START - ZOOM_OUT_TRANSITION_COMPLETE),
            1
          );
          setTransitionProgress(progress);
        } else if (newScale <= 1) {
          // Clear target when back to normal zoom level
          setTargetNodeForZoom(null);
        }
      }
    }
  };

  // Touch handler for mobile pinch zoom
  const handleTouchMove = (e: any) => {
    e.evt.preventDefault();
    if (isAnimating) return;

    const touch1 = e.evt.touches[0];
    const touch2 = e.evt.touches[1];

    if (touch1 && touch2) {
      const dist = Math.sqrt(
        Math.pow(touch2.clientX - touch1.clientX, 2) +
        Math.pow(touch2.clientY - touch1.clientY, 2)
      );

      if (lastTouchDistance !== null) {
        handleWheel({
          evt: {
            preventDefault: () => {},
            deltaY: -(dist - lastTouchDistance) * 2,
          }
        });
      }

      setLastTouchDistance(dist);
    }
  };

  const handleTouchEnd = () => {
    setLastTouchDistance(null);
  };

  const completeZoomIn = (node: any) => {
    if (!node.child) return;
    
    setIsTransitioning(false);
    setIsZoomingOut(false);
    setNextLayerData(null);
    setTransitionProgress(0);
    setCurrentLayer(node.child);
    setScale(1); // Reset scale to 1 for the new layer
    // Keep parent node position for zoom out
  };

  const completeZoomOut = () => {
    if (!parentLayerBeingTransitionedTo) return;
    
    const currentIndex = visitedLayers.indexOf(currentLayer);
    
    setIsTransitioning(false);
    setIsZoomingOut(false);
    setNextLayerData(null);
    setTransitionProgress(0);
    
    // Switch to parent layer
    setCurrentLayer(parentLayerBeingTransitionedTo);
    setParentLayerBeingTransitionedTo(null);
    setScale(1); // Reset scale to 1 for the parent layer
    setParentNodePosition(null); // Clear parent node position
    
    // Update visited layers AFTER switching
    if (currentIndex > 0) {
      setVisitedLayers(visitedLayers.slice(0, currentIndex));
    }
  };

  const currentLayerData = layers.find((l: any) => l.id === currentLayer);
  if (!currentLayerData) return null;

  const centerX = stageWidth / 2;
  const centerY = stageHeight / 2;
  
  let radiusFactor = 0.25;
  if (isMobile) radiusFactor = 0.28;
  else if (isTablet) radiusFactor = 0.26;
  
  const radius = Math.min(stageWidth, stageHeight) * radiusFactor;
  const arrangedNodes = arrangeNodesInCircle(currentLayerData.nodes, centerX, centerY, radius);

  // Smoother easing function for transitions (moved up before using it)
  const easedProgress = transitionProgress * transitionProgress * transitionProgress * (transitionProgress * (transitionProgress * 6 - 15) + 10);

  let currentLayerScale = 1;
  let currentLayerOffset = { x: 0, y: 0 };
  
  // Don't apply layer transformations during GSAP animations (isAnimating) - Stage handles it
  if (!isAnimating) {
    if (isTransitioning && isZoomingOut) {
      // During zoom out transition, current layer should shrink from the parent's position
      currentLayerScale = 1 - (easedProgress * 0.2); // Shrinks from 1.0 to 0.8
      const zoomOriginX = parentNodePosition?.x || centerX;
      const zoomOriginY = parentNodePosition?.y || centerY;
      currentLayerOffset.x = zoomOriginX * (1 - currentLayerScale);
      currentLayerOffset.y = zoomOriginY * (1 - currentLayerScale);
    } else if (scale !== 1 && !isTransitioning) {
      // Normal zoom (not transitioning)
      currentLayerScale = scale;
      const zoomOriginX = targetNodeForZoom?.x || centerX;
      const zoomOriginY = targetNodeForZoom?.y || centerY;
      currentLayerOffset.x = zoomOriginX * (1 - scale);
      currentLayerOffset.y = zoomOriginY * (1 - scale);
    } else if (isTransitioning && !isZoomingOut && scale >= ZOOM_TRANSITION_START) {
      // During zoom in transition, current layer should grow
      currentLayerScale = scale;
      const zoomOriginX = targetNodeForZoom?.x || centerX;
      const zoomOriginY = targetNodeForZoom?.y || centerY;
      currentLayerOffset.x = zoomOriginX * (1 - scale);
      currentLayerOffset.y = zoomOriginY * (1 - scale);
    }
  }

  const arrangedNextNodes = isTransitioning && nextLayerData 
    ? arrangeNodesInCircle(nextLayerData.nodes, centerX, centerY, radius)
    : [];

  const currentLayerOpacity = isTransitioning ? 1 - easedProgress : 1;
  const nextLayerOpacity = isTransitioning ? easedProgress : 0;
  
  let nextLayerScale = 1;
  let nextLayerOffset = { x: 0, y: 0 };
  
  // Don't apply layer transformations during GSAP animations (isAnimating) - Stage handles it
  if (!isAnimating && isTransitioning) {
    if (isZoomingOut) {
      // Zoom out: next layer (parent) scales from larger to normal, zooming from parent node position
      nextLayerScale = 1.2 - (easedProgress * 0.2);
      const zoomOriginX = parentNodePosition?.x || centerX;
      const zoomOriginY = parentNodePosition?.y || centerY;
      nextLayerOffset.x = zoomOriginX * (1 - nextLayerScale);
      nextLayerOffset.y = zoomOriginY * (1 - nextLayerScale);
    } else if (scale >= ZOOM_TRANSITION_START) {
      // Zoom in: next layer (child) scales from smaller to normal
      nextLayerScale = 0.8 + (easedProgress * 0.2);
      const zoomOriginX = targetNodeForZoom?.x || centerX;
      const zoomOriginY = targetNodeForZoom?.y || centerY;
      nextLayerOffset.x = zoomOriginX * (1 - nextLayerScale);
      nextLayerOffset.y = zoomOriginY * (1 - nextLayerScale);
    }
  }

  return (
    <div 
      ref={containerRef} 
      style={{ 
        width: "100%", 
        height: "100vh", 
        position: "relative",
        overflow: "hidden",
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        transitionToParent();
      }}
    >
      <LayerNavigator
        currentLayer={currentLayer}
        visitedLayers={visitedLayers}
        onNavigate={handleLayerNavigate}
      />

      <Stage
        ref={stageRef}
        width={stageWidth}
        height={stageHeight}
        style={{ backgroundColor: "transparent", touchAction: "none" }}
        onWheel={handleWheel}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <Layer 
          key={currentLayerData.id} 
          opacity={currentLayerOpacity}
          scaleX={currentLayerScale}
          scaleY={currentLayerScale}
          x={currentLayerOffset.x}
          y={currentLayerOffset.y}
        >
          {arrangedNodes.map((node: any) => {
            const isTargetNode = targetNodeForZoom?.id === node.id && scale > 1;
            return (
              <Node
                key={node.id}
                layer={currentLayerData}
                node={node}
                onClick={handleNodeClick}
                isTargeted={isTargetNode}
                fadeAmount={isTargetNode && isTransitioning ? easedProgress : 0}
              />
            );
          })}
        </Layer>

        {isTransitioning && nextLayerData && (
          <Layer 
            key={nextLayerData.id} 
            opacity={nextLayerOpacity}
            scaleX={nextLayerScale}
            scaleY={nextLayerScale}
            x={nextLayerOffset.x}
            y={nextLayerOffset.y}
          >
            {arrangedNextNodes.map((node: any) => (
              <Node
                key={node.id}
                layer={nextLayerData}
                node={node}
                onClick={handleNodeClick}
                isTargeted={false}
              />
            ))}
          </Layer>
        )}
      </Stage>
    </div>
  );
};
