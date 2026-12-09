import Image from "next/image";

export const LOGO_SRC = "/brand/logo.png";
export const LOGO_RATIO = 1148 / 1225; // height / width of the trimmed logo

/** Official DSC hexagon mark (transparent PNG cut from the client's logo). */
export default function HexLogo({
  size = 40,
  className,
  priority = false,
}: {
  size?: number;
  className?: string;
  priority?: boolean;
}) {
  return (
    <Image
      src={LOGO_SRC}
      alt=""
      aria-hidden="true"
      width={size}
      height={Math.round(size * LOGO_RATIO)}
      sizes={`${size}px`}
      priority={priority}
      className={className}
    />
  );
}
