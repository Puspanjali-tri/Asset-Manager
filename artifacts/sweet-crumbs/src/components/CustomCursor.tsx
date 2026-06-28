import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

export default function CustomCursor() {
  const mouseX = useMotionValue(-100);
  const mouseY = useMotionValue(-100);
  const isHovering = useRef(false);
  const cursorRef = useRef<HTMLDivElement>(null);

  const springConfig = { damping: 28, stiffness: 220, mass: 0.5 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    if (isMobile) return;

    const move = (e: MouseEvent) => {
      mouseX.set(e.clientX - 10);
      mouseY.set(e.clientY - 10);
    };

    const enter = () => {
      isHovering.current = true;
      if (cursorRef.current) {
        cursorRef.current.style.width = "32px";
        cursorRef.current.style.height = "32px";
        cursorRef.current.style.background = "rgba(201,149,110,0.3)";
        cursorRef.current.style.border = "1.5px solid rgba(201,149,110,0.8)";
      }
    };
    const leave = () => {
      isHovering.current = false;
      if (cursorRef.current) {
        cursorRef.current.style.width = "20px";
        cursorRef.current.style.height = "20px";
        cursorRef.current.style.background = "rgba(201,149,110,0.6)";
        cursorRef.current.style.border = "none";
      }
    };

    window.addEventListener("mousemove", move);
    const interactives = document.querySelectorAll("a, button, [role='button'], input, select, label");
    interactives.forEach((el) => {
      el.addEventListener("mouseenter", enter);
      el.addEventListener("mouseleave", leave);
    });

    const observer = new MutationObserver(() => {
      const els = document.querySelectorAll("a, button, [role='button'], input, select, label");
      els.forEach((el) => {
        el.addEventListener("mouseenter", enter);
        el.addEventListener("mouseleave", leave);
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.removeEventListener("mousemove", move);
      observer.disconnect();
    };
  }, [mouseX, mouseY]);

  if (typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches) {
    return null;
  }

  return (
    <motion.div
      ref={cursorRef}
      style={{ x, y, position: "fixed", top: 0, left: 0, zIndex: 9999, pointerEvents: "none" }}
    >
      <div
        style={{
          width: "20px",
          height: "20px",
          borderRadius: "50%",
          background: "rgba(201,149,110,0.6)",
          boxShadow: "0 0 12px rgba(201,149,110,0.3)",
          transition: "width 0.2s, height 0.2s, background 0.2s",
        }}
        ref={cursorRef}
      />
    </motion.div>
  );
}
