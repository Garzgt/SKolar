import styles from "./Skeleton.module.css";

export default function Skeleton({ width, height, radius, className = "", style = {} }) {
  return (
    <span
      className={`${styles.block} ${className}`}
      style={{
        width,
        height,
        borderRadius: radius,
        ...style,
      }}
    />
  );
}
