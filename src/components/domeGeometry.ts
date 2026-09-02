import * as THREE from 'three'

/**
 * Computes every strut in a geodesic dome: a subdivided icosahedron
 * clipped to its upper hemisphere. IcosahedronGeometry is non-indexed
 * (each triangle owns its own vertices), so edges are deduped by rounded
 * position to avoid drawing shared struts twice.
 *
 * Returns a flat position array (x1,y1,z1, x2,y2,z2, ...) — one pair of
 * points per strut — suitable for LineSegmentsGeometry.setPositions().
 */
export function buildDomeStrutPositions(radius: number, detail: number) {
  const icosahedron = new THREE.IcosahedronGeometry(radius, detail)
  const position = icosahedron.getAttribute('position')

  const seen = new Set<string>()
  const points: number[] = []
  const key = (v: THREE.Vector3) => `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`

  for (let i = 0; i < position.count; i += 3) {
    const triangle = [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(position, i + j))

    if (triangle.every((v) => v.y >= -1e-3)) {
      for (const [a, b] of [
        [0, 1],
        [1, 2],
        [2, 0],
      ]) {
        const pa = triangle[a]
        const pb = triangle[b]
        const forward = `${key(pa)}|${key(pb)}`
        const backward = `${key(pb)}|${key(pa)}`
        if (!seen.has(forward) && !seen.has(backward)) {
          seen.add(forward)
          points.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z)
        }
      }
    }
  }

  icosahedron.dispose()

  return points
}
