export function getBallLabel(ball) {
  if (ball.is_wicket) return "W";

  if (ball.extra_type === "wide") return "Wd";

  if (ball.extra_type === "no_ball") return "Nb";

  return String(ball.runs);
}

export function getBallColor(ball) {
  if (ball.is_wicket) {
    return "bg-red-600 text-white";
  }

  if (ball.extras > 0) {
    return "bg-amber-600 text-white";
  }

  if (ball.runs === 6) {
    return "bg-emerald-600 text-white";
  }

  if (ball.runs === 4) {
    return "bg-blue-600 text-white";
  }

  return "bg-slate-700 text-slate-200";
}

export function getBallDescription(ball) {
  if (ball.is_wicket) {
    return `${ball.batter} loses their wicket.`;
  }

  if (ball.extra_type === "wide") {
    return `${ball.bowler} bowls a wide.`;
  }

  if (ball.extra_type === "no_ball") {
    return `${ball.bowler} bowls a no-ball.`;
  }

  if (ball.runs === 0) {
    return `Dot ball for ${ball.batter}.`;
  }

  return `${ball.batter} scores ${ball.runs} ${
    ball.runs === 1 ? "run" : "runs"
  }.`;
}
