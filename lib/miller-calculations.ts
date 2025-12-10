export interface MillerIndices {
  h: number
  k: number
  l: number
}

export type CalculationType = "direction" | "plane"

export interface CalculationResult {
  simplified: string
  description: string
  family: string
}

function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b !== 0) {
    const temp = b
    b = a % b
    a = temp
  }
  return a || 1
}

function simplifyIndices(h: number, k: number, l: number): string {
  // Avoid division by zero and meaningless Miller indices
  if (h === 0 && k === 0 && l === 0) return "0 0 0"

  const divisor = gcd(gcd(h, k), l) || 1
  const sh = h / divisor
  const sk = k / divisor
  const sl = l / divisor

  //Return a readable format
  return `${sh} ${sk} ${sl}`
}

function getDirectionDescription(h: number, k: number, l: number): string {
  if (h !== 0 && k === 0 && l === 0) {
    return "Direction parallèle à l'axe a"
  }
  if (h === 0 && k !== 0 && l === 0) {
    return "Direction parallèle à l'axe b"
  }
  if (h === 0 && k === 0 && l !== 0) {
    return "Direction parallèle à l'axe c"
  }
  if (h === k && k === l && h !== 0) {
    return "Direction diagonale du cube, équivalente dans toutes les directions"
  }
  if (h !== 0 && k !== 0 && l === 0) {
    return "Direction dans le plan ab"
  }
  if (h !== 0 && k === 0 && l !== 0) {
    return "Direction dans le plan ac"
  }
  if (h === 0 && k !== 0 && l !== 0) {
    return "Direction dans le plan bc"
  }
  return "Direction cristallographique générale dans l'espace tridimensionnel"
}

function getPlaneDescription(h: number, k: number, l: number): string {
  if (h !== 0 && k === 0 && l === 0) {
    return "Plan perpendiculaire à l'axe a"
  }
  if (h === 0 && k !== 0 && l === 0) {
    return "Plan perpendiculaire à l'axe b"
  }
  if (h === 0 && k === 0 && l !== 0) {
    return "Plan perpendiculaire à l'axe c"
  }
  if (h === k && k === l && h !== 0) {
    return "Plan octaédrique, coupe les trois axes à distances égales"
  }
  if (h !== 0 && k !== 0 && l === 0) {
    return "Plan parallèle à l'axe c"
  }
  if (h !== 0 && k === 0 && l !== 0) {
    return "Plan parallèle à l'axe b"
  }
  if (h === 0 && k !== 0 && l !== 0) {
    return "Plan parallèle à l'axe a"
  }
  return "Plan cristallographique général coupant les trois axes"
}

export function calculateMillerIndices(indices: MillerIndices, type: CalculationType): CalculationResult {
  const { h, k, l } = indices
  const simplified = simplifyIndices(h, k, l)
  const description = type === "direction" ? getDirectionDescription(h, k, l) : getPlaneDescription(h, k, l)

  const family = type === "direction" ? `Direction [${simplified}]` : `Plan (${simplified})`

  return {
    simplified,
    description,
    family,
  }
}
