import type { ReactNode, SVGProps } from "react";

type Props = {
  children: ReactNode;
  size?: number;
  className?: string;
  "aria-label"?: string;
} & Omit<SVGProps<SVGSVGElement>, "children">;

/** Marco sticker: borde blanco 3px, contorno navy 2px, sombra dura. */
export function Sticker({
  children,
  size = 56,
  className = "",
  "aria-label": ariaLabel,
  ...rest
}: Props) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      role={ariaLabel ? "img" : "presentation"}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={className}
      style={{ filter: "drop-shadow(2px 3px 0 #031C3E)" }}
      {...rest}
    >
      <rect
        x="3"
        y="3"
        width="58"
        height="58"
        rx="14"
        fill="#FFFFFF"
        stroke="#031C3E"
        strokeWidth="2"
      />
      <rect x="6" y="6" width="52" height="52" rx="12" fill="#D8F0FD" />
      {children}
    </svg>
  );
}
