import React from "react";

interface VirtualContainerProps {
  totalHeight: number;
  offsetY: number;
  children: React.ReactNode;
  header: React.ReactNode;
}

export const VirtualContainer = React.forwardRef<
  HTMLDivElement,
  VirtualContainerProps
>(({ totalHeight, offsetY, children, header }, ref) => {
  return (
    <div
      ref={ref}
      className="w-full h-full overflow-auto relative"
    >
      <div className="min-w-[1200px]">
        {header}

        <div
          style={{
            position: "relative",
            height: `${totalHeight}px`,
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              transform: `translateY(${offsetY}px)`,
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
});

VirtualContainer.displayName = "VirtualContainer";