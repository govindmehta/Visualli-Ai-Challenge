import { gsap } from "gsap";

/**
 * Zoom In Animation
 * Current layer stays in place, zooms in slightly and fades out
 * Then the next layer fades in from the same position
 */
export const zoomIn = ({ 
  stageRef, 
  onMidTransition, 
  onComplete,
}: { 
  stageRef: any; 
  onMidTransition?: () => void;
  onComplete?: () => void;
  nodePosition?: { x: number; y: number };
}) => {
  const stage = stageRef.current;
  if (!stage) return;

  const tl = gsap.timeline();
  
  // Get stage dimensions for proper offsetting
  const stageWidth = stage.width();
  const stageHeight = stage.height();
  
  // Calculate the center offset needed to zoom from center
  const centerX = stageWidth / 2;
  const centerY = stageHeight / 2;
  
  // Target scale for zoom in effect
  const zoomScale = 1.3;
  
  // Calculate offset to keep zoom centered
  const offsetX = centerX * (1 - zoomScale);
  const offsetY = centerY * (1 - zoomScale);

  // Phase 1: Current layer zooms in slightly and fades out (stays centered)
  tl.to(stage, {
    duration: 0.3,
    scaleX: zoomScale,
    scaleY: zoomScale,
    x: offsetX,
    y: offsetY,
    opacity: 0,
    ease: "power2.inOut",
    onComplete: () => {
      // Switch to new layer at mid-transition
      if (onMidTransition) onMidTransition();
      // Reset stage for new layer - slightly zoomed out
      gsap.set(stage, { scaleX: 0.9, scaleY: 0.9, x: centerX * 0.1, y: centerY * 0.1, opacity: 0 });
    },
  })
  // Phase 2: New layer fades in from slightly zoomed out to normal
  .to(stage, {
    duration: 0.3,
    scaleX: 1,
    scaleY: 1,
    x: 0,
    y: 0,
    opacity: 1,
    ease: "power2.inOut",
    onComplete,
  });
};

/**
 * Zoom Out Animation (Mirror of Zoom In)
 * Phase 1: Current (child) layer zooms out (shrinks to 0.9x) toward parent node and fades
 * Phase 2: Parent layer appears zoomed in (1.3x) focused on parent node with opacity 0
 * Phase 3: Parent layer zooms out from 1.3x to 1.0x (normal) while fading in
 * This mirrors the zoom in behavior: parent gets big then zooms out to normal
 */
export const zoomOut = ({ 
  stageRef, 
  onMidTransition, 
  onComplete,
  nodePosition,
}: { 
  stageRef: any; 
  onMidTransition?: () => void;
  onComplete?: () => void;
  nodePosition?: { x: number; y: number };
}) => {
  const stage = stageRef.current;
  if (!stage) return;

  const tl = gsap.timeline();
  
  // Get stage dimensions
  const stageWidth = stage.width();
  const stageHeight = stage.height();
  
  // Use parent node position if available, otherwise use center
  const originX = nodePosition?.x || stageWidth / 2;
  const originY = nodePosition?.y || stageHeight / 2;
  
  // Shrink to 0.9 (reverse of child appearing at 0.9 in zoom in)
  const shrinkScale = 0.9;
  
  // Calculate offset to zoom toward the parent node position
  const offsetX = originX * (1 - shrinkScale);
  const offsetY = originY * (1 - shrinkScale);

  // Phase 1: Current (child) layer zooms out to 0.9x and fades (reverse of zoom in phase 2)
  tl.to(stage, {
    duration: 0.3,
    scaleX: shrinkScale,
    scaleY: shrinkScale,
    x: offsetX,
    y: offsetY,
    opacity: 0,
    ease: "power2.inOut",
    onComplete: () => {
      if (onMidTransition) onMidTransition();
      
      // Reset stage for parent layer - start at 1.3x zoom (same as zoom in)
      const parentZoomScale = 1.3;
      const parentZoomOffsetX = originX * (1 - parentZoomScale);
      const parentZoomOffsetY = originY * (1 - parentZoomScale);
      
      gsap.set(stage, { 
        scaleX: parentZoomScale, 
        scaleY: parentZoomScale, 
        x: parentZoomOffsetX, 
        y: parentZoomOffsetY, 
        opacity: 0 
      });
    },
  })
  // Phase 2: Parent layer zooms out from 1.3x to 1.0x while fading in (mirror of zoom in)
  .to(stage, {
    duration: 0.3,
    scaleX: 1,
    scaleY: 1,
    x: 0,
    y: 0,
    opacity: 1,
    ease: "power2.inOut",
    onComplete,
  });
};

/**
 * Smooth Layer Transition (for direct navigation via bubbles and home button)
 * Stays in place with gentle zoom and fade effects
 */
export const smoothLayerTransition = ({
  stageRef,
  onMidTransition,
  onComplete,
}: {
  stageRef: any;
  onMidTransition?: () => void;
  onComplete?: () => void;
}) => {
  const stage = stageRef.current;
  if (!stage) return;

  const tl = gsap.timeline();
  
  // Get stage dimensions for proper centering
  const stageWidth = stage.width();
  const stageHeight = stage.height();
  const centerX = stageWidth / 2;
  const centerY = stageHeight / 2;
  
  // Subtle zoom out scale
  const fadeOutScale = 0.95;
  const fadeOutOffsetX = centerX * (1 - fadeOutScale);
  const fadeOutOffsetY = centerY * (1 - fadeOutScale);

  // Phase 1: Current layer zooms out slightly and fades (stays centered)
  tl.to(stage, {
    duration: 0.25,
    scaleX: fadeOutScale,
    scaleY: fadeOutScale,
    x: fadeOutOffsetX,
    y: fadeOutOffsetY,
    opacity: 0,
    ease: "power2.inOut",
    onComplete: () => {
      if (onMidTransition) onMidTransition();
      // Reset stage for new layer - slightly zoomed out
      const fadeInScale = 0.95;
      const fadeInOffsetX = centerX * (1 - fadeInScale);
      const fadeInOffsetY = centerY * (1 - fadeInScale);
      gsap.set(stage, { 
        scaleX: fadeInScale, 
        scaleY: fadeInScale, 
        x: fadeInOffsetX, 
        y: fadeInOffsetY, 
        opacity: 0 
      });
    },
  })
  // Phase 2: New layer fades in from slightly zoomed out to normal (stays centered)
  .to(stage, {
    duration: 0.25,
    scaleX: 1,
    scaleY: 1,
    x: 0,
    y: 0,
    opacity: 1,
    ease: "power2.inOut",
    onComplete,
  });
};

