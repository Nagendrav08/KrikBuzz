import {
  getBallLabel,
  getBallColor,
  getBallDescription,
} from "../../utils/formatBall";

export default function BallIndicator({
  ball,
  large = false,
}) {
  return (
    <span
      title={getBallDescription(ball)}
      aria-label={getBallDescription(ball)}
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-bold ${
        large
          ? "h-10 w-10 text-sm"
          : "h-8 w-8 text-xs"
      } ${getBallColor(ball)}`}
    >
      {getBallLabel(ball)}
    </span>
  );
}
