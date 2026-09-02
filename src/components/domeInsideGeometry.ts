import * as THREE from 'three'

export type DomeStructure = {
  vertices: THREE.Vector3[]
  edges: [number, number][]
  faces: [number, number, number][]
  adjacency: Map<number, number[]>
}

/**
 * Same upper-hemisphere-of-a-subdivided-icosahedron shape as domeGeometry.ts,
 * but keeps faces and vertex adjacency instead of collapsing straight to a
 * flat edge list — needed to find a "central" face and trace straight lines
 * of struts across the mesh.
 */
export function buildDomeStructure(radius: number, detail: number): DomeStructure {
  const icosahedron = new THREE.IcosahedronGeometry(radius, detail)
  const position = icosahedron.getAttribute('position')

  const vertices: THREE.Vector3[] = []
  const indexOf = new Map<string, number>()
  const key = (v: THREE.Vector3) => `${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`

  const getIndex = (v: THREE.Vector3) => {
    const k = key(v)
    let i = indexOf.get(k)
    if (i === undefined) {
      i = vertices.length
      vertices.push(v.clone())
      indexOf.set(k, i)
    }
    return i
  }

  const faces: [number, number, number][] = []
  const edgeSet = new Set<string>()
  const edges: [number, number][] = []

  const addEdge = (a: number, b: number) => {
    const forward = `${a}|${b}`
    const backward = `${b}|${a}`
    if (!edgeSet.has(forward) && !edgeSet.has(backward)) {
      edgeSet.add(forward)
      edges.push([a, b])
    }
  }

  for (let i = 0; i < position.count; i += 3) {
    const triVerts = [0, 1, 2].map((j) => new THREE.Vector3().fromBufferAttribute(position, i + j))

    if (triVerts.every((v) => v.y >= -1e-3)) {
      const idx = triVerts.map(getIndex) as [number, number, number]
      faces.push(idx)
      addEdge(idx[0], idx[1])
      addEdge(idx[1], idx[2])
      addEdge(idx[2], idx[0])
    }
  }

  icosahedron.dispose()

  const adjacency = new Map<number, number[]>()
  for (const [a, b] of edges) {
    if (!adjacency.has(a)) adjacency.set(a, [])
    if (!adjacency.has(b)) adjacency.set(b, [])
    adjacency.get(a)!.push(b)
    adjacency.get(b)!.push(a)
  }

  return { vertices, edges, faces, adjacency }
}

/** The face whose centroid sits highest — directly "overhead" for someone standing inside the dome. */
export function findApexFace(structure: DomeStructure): [number, number, number] {
  let best = structure.faces[0]
  let bestY = -Infinity

  for (const face of structure.faces) {
    const y = structure.vertices[face[0]].y + structure.vertices[face[1]].y + structure.vertices[face[2]].y
    if (y > bestY) {
      bestY = y
      best = face
    }
  }

  return best
}

/**
 * Walks the strut network starting at the fromIdx->toIdx edge, continuing past
 * `to` through whichever neighboring strut deviates least from the incoming
 * direction — i.e. the "straightest" continuation, the way a rib of a real
 * geodesic dome reads as one long line even though it's built from many struts.
 * Stops at a dead end (rim) or once the straightest option is no longer a
 * reasonably straight continuation.
 */
export function traceStraightPath(structure: DomeStructure, fromIdx: number, toIdx: number, maxSteps = 40): number[] {
  const path = [fromIdx, toIdx]
  let prevIdx = fromIdx
  let currIdx = toIdx

  for (let step = 0; step < maxSteps; step++) {
    const incoming = structure.vertices[currIdx].clone().sub(structure.vertices[prevIdx]).normalize()
    const neighbors = structure.adjacency.get(currIdx) ?? []

    let bestNext = -1
    let bestDot = -Infinity

    for (const n of neighbors) {
      if (n === prevIdx) continue
      const outgoing = structure.vertices[n].clone().sub(structure.vertices[currIdx]).normalize()
      const dot = incoming.dot(outgoing)
      if (dot > bestDot) {
        bestDot = dot
        bestNext = n
      }
    }

    if (bestNext === -1 || bestDot < 0.6) break

    path.push(bestNext)
    prevIdx = currIdx
    currIdx = bestNext
  }

  return path
}

/** Full straight line through a face's edge, extended outward in both directions. */
export function traceThroughEdge(structure: DomeStructure, from: number, to: number): number[] {
  const pastTo = traceStraightPath(structure, from, to)
  const pastFrom = traceStraightPath(structure, to, from)
  const prefix = pastFrom.slice(2).reverse()
  return [...prefix, ...pastTo]
}
