export function splitGoals(value: string): string[] {
  return value
    .split(',')
    .map((goal) => goal.trim())
    .filter((goal) => goal.length > 0);
}
