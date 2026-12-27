export function getPredictionTarget(match, balls) {
  if (!match) return null;

  const inningsFinished =
    match.legal_balls >= match.max_overs * 6 ||
    match.wickets >= 10;

  if (inningsFinished) {
    return {
      innings: match.innings + 1,
      over: 1,
    };
  }

  const currentOver =
    Math.floor(match.legal_balls / 6) + 1;

  const overStarted = balls.some(
    (ball) =>
      ball.innings === match.innings &&
      ball.over === currentOver
  );

  const targetOver = overStarted
    ? currentOver + 1
    : currentOver;

  if (targetOver > match.max_overs) {
    return {
      innings: match.innings + 1,
      over: 1,
    };
  }

  return {
    innings: match.innings,
    over: targetOver,
  };
}
