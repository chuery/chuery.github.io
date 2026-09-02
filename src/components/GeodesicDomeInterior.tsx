import { useMemo, useRef } from 'react'
import { Canvas, extend, useFrame, useThree, type ThreeElement } from '@react-three/fiber'
import { OrbitControls, Line, Html } from '@react-three/drei'
import * as THREE from 'three'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { buildDomeStructure, findApexFace, traceThroughEdge, type DomeStructure } from './domeInsideGeometry'
import './GeodesicDomeInterior.css'

extend({ LineSegments2, LineMaterial })

declare module '@react-three/fiber' {
  interface ThreeElements {
    lineSegments2: ThreeElement<typeof LineSegments2>
    lineMaterial: ThreeElement<typeof LineMaterial>
  }
}

const RADIUS = 6
const DETAIL = 4
const DIM_COLOR = '#c7cbff'
const HIGHLIGHT_COLOR = '#ffffff'

// The actual <Canvas>/<OrbitControls> setup below — kept as one source of truth so the
// "which edge reads as the bottom" calculation always matches the real initial view.
const CAMERA_POSITION: [number, number, number] = [0, 0.6, 0.3]
const CAMERA_FOV = 85
const CAMERA_TARGET: [number, number, number] = [0, RADIUS * 0.85, 0]

function pointOnPath(path: THREE.Vector3[], fraction: number) {
  const idx = Math.max(1, Math.min(path.length - 2, Math.round((path.length - 1) * fraction)))
  return { anchor: path[idx], direction: path[idx + 1].clone().sub(path[idx - 1]) }
}

/**
 * Picks whichever edge projects lowest on screen under the dome's initial camera view.
 * World-space Y isn't a reliable proxy for screen-space "bottom" once perspective and
 * camera tilt are involved — a vertex closer to the camera can sit lower on screen despite
 * having a higher world Y than one further away. Projecting through a reference camera
 * (matching the real one) is what makes "bottom" here actually mean bottom-of-screen.
 */
function pickBottomEdgeIndex(structure: DomeStructure, edgePairs: [number, number][]) {
  const referenceCamera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.1, 1000)
  referenceCamera.position.set(...CAMERA_POSITION)
  referenceCamera.lookAt(...CAMERA_TARGET)
  referenceCamera.updateMatrixWorld()

  let bestIndex = 0
  let bestScreenY = Infinity

  edgePairs.forEach(([a, b], i) => {
    const midpoint = structure.vertices[a].clone().add(structure.vertices[b]).multiplyScalar(0.5)
    const screenY = midpoint.project(referenceCamera).y
    if (screenY < bestScreenY) {
      bestScreenY = screenY
      bestIndex = i
    }
  })

  return bestIndex
}

function DomeLabel({
  text,
  to,
  anchor,
  direction,
  onNavigate,
}: {
  text: string
  to: string
  anchor: THREE.Vector3
  direction: THREE.Vector3
  onNavigate: (path: string) => void
}) {
  const linkRef = useRef<HTMLAnchorElement>(null)
  const { camera } = useThree()

  useFrame(() => {
    const el = linkRef.current
    if (!el) return
    const p0 = anchor.clone().project(camera)
    const p1 = anchor.clone().add(direction).project(camera)
    let angle = Math.atan2(-(p1.y - p0.y), p1.x - p0.x)
    // A line and its opposite direction have the same slope but opposite rotation —
    // keep the angle within ±90° so the text reads upright instead of upside-down.
    if (angle > Math.PI / 2) angle -= Math.PI
    else if (angle < -Math.PI / 2) angle += Math.PI
    el.style.transform = `rotate(${angle}rad)`
  })

  return (
    <Html position={anchor} center>
      <a
        ref={linkRef}
        className="domeLabel"
        href={to}
        onClick={(event) => {
          event.preventDefault()
          onNavigate(to)
        }}
      >
        {text}
      </a>
    </Html>
  )
}

function DomeInterior({ onNavigate }: { onNavigate: (path: string) => void }) {
  const { size } = useThree()
  const structure = useMemo(() => buildDomeStructure(RADIUS, DETAIL), [])

  const baseGeometry = useMemo(() => {
    const positions: number[] = []
    for (const [a, b] of structure.edges) {
      const pa = structure.vertices[a]
      const pb = structure.vertices[b]
      positions.push(pa.x, pa.y, pa.z, pb.x, pb.y, pb.z)
    }
    const geometry = new LineSegmentsGeometry()
    geometry.setPositions(positions)
    return geometry
  }, [structure])

  const edgePairs = useMemo<[number, number][]>(() => {
    const [a, b, c] = findApexFace(structure)
    return [
      [a, b],
      [b, c],
      [c, a],
    ]
  }, [structure])

  const highlightPaths = useMemo(
    () => edgePairs.map(([from, to]) => traceThroughEdge(structure, from, to).map((i) => structure.vertices[i])),
    [structure, edgePairs],
  )

  // The central triangle's "bottom" edge — the one that actually reads lowest on screen
  // under the dome's initial camera view — carries all three labels, spread along its length.
  const bottomPath = useMemo(
    () => highlightPaths[pickBottomEdgeIndex(structure, edgePairs)],
    [structure, edgePairs, highlightPaths],
  )

  const labels = useMemo(() => {
    const startIsLeft = bottomPath[0].x < bottomPath[bottomPath.length - 1].x
    const leftEnd = startIsLeft ? 0 : 1
    const rightEnd = startIsLeft ? 1 : 0

    return [
      { text: 'we built one!', to: '/we-built-one', fraction: THREE.MathUtils.lerp(0.5, leftEnd, 0.7) },
      { text: 'my theses', to: '/my-theses', fraction: 0.5 },
      { text: 'more on...geodesic domes', to: '/geodesic-domes', fraction: THREE.MathUtils.lerp(0.5, rightEnd, 0.35) },
    ]
  }, [bottomPath])

  return (
    <group>
      <lineSegments2 geometry={baseGeometry}>
        <lineMaterial
          color={DIM_COLOR}
          linewidth={1.5}
          resolution={[size.width, size.height]}
          transparent
          opacity={0.35}
        />
      </lineSegments2>
      {highlightPaths.map((points, i) => (
        <Line key={i} points={points} color={HIGHLIGHT_COLOR} lineWidth={4} />
      ))}
      {labels.map((label) => {
        const { anchor, direction } = pointOnPath(bottomPath, label.fraction)
        return (
          <DomeLabel
            key={label.to}
            text={label.text}
            to={label.to}
            anchor={anchor}
            direction={direction}
            onNavigate={onNavigate}
          />
        )
      })}
    </group>
  )
}

export default function GeodesicDomeInterior({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <Canvas camera={{ position: CAMERA_POSITION, fov: CAMERA_FOV }} gl={{ alpha: true }}>
      <ambientLight intensity={1.2} />
      <DomeInterior onNavigate={onNavigate} />
      <OrbitControls target={CAMERA_TARGET} enableZoom={false} enablePan={false} />
    </Canvas>
  )
}
