/** Versão semântica simples `x.y.z` (sem pré-release). */
export type SemanticVersion = readonly [number, number, number];

/** Converte `"v1.2.3"`/`"1.2"` em `[1, 2, 3]`; `null` quando inválido. */
export function parseVersion(value: string | null | undefined): SemanticVersion | null {
  if (!value) return null;
  const match = value.trim().match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?$/);
  if (!match) return null;
  return [Number(match[1]), Number(match[2] ?? 0), Number(match[3] ?? 0)];
}

/** Negativo quando `a < b`, positivo quando `a > b`, zero quando iguais. */
export function compareVersions(a: SemanticVersion, b: SemanticVersion): number {
  for (let index = 0; index < 3; index += 1) {
    const diff = a[index] - b[index];
    if (diff !== 0) return diff;
  }
  return 0;
}

/** `true` quando `candidate` é uma versão válida mais nova que `current`. */
export function isNewerVersion(
  candidate: string | null | undefined,
  current: string | null | undefined,
): boolean {
  const parsedCandidate = parseVersion(candidate);
  const parsedCurrent = parseVersion(current);
  if (!parsedCandidate || !parsedCurrent) return false;
  return compareVersions(parsedCandidate, parsedCurrent) > 0;
}
