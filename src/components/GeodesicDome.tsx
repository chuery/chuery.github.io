import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Canvas, extend, useFrame, useThree, type ThreeElement } from '@react-three/fiber'
import * as THREE from 'three'
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js'
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js'
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js'
import { buildDomeStrutPositions } from './domeGeometry'

extend({ LineSegments2, LineMaterial })

declare module '@react-three/fiber' {
  interface ThreeElements {
    lineSegments2: ThreeElement<typeof LineSegments2>
    lineMaterial: ThreeElement<typeof LineMaterial>
  }
}

const STRUT_COLOR = '#c7cbff'
// Strut thickness in screen pixels — tune this to make the wireframe bolder/thinner.
const STRUT_THICKNESS = 2
const ENTER_DURATION = 1.4
const BASE_OPACITY = 0.9

// Accelerating "falling into" curve — starts slow, speeds up toward the cut.
function easeInCubic(t: number) {
  return t * t * t
}

function DomeMesh({ entering, onEnter }: { entering: boolean; onEnter: () => void }) {
  const groupRef = useRef<THREE.Group>(null)
  const materialRef = useRef<LineMaterial>(null)
  const progressRef = useRef(0)
  const hasEnteredRef = useRef(false)
  const { size } = useThree()

  const geometry = useMemo(() => {
    const g = new LineSegmentsGeometry()
    g.setPositions(buildDomeStrutPositions(2.0, 3))
    return g
  }, [])

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return

    if (!entering) {
      group.rotation.y += delta * 0.15
      return
    }

    progressRef.current = Math.min(1, progressRef.current + delta / ENTER_DURATION)
    const t = easeInCubic(progressRef.current)

    const camera = state.camera as THREE.PerspectiveCamera
    camera.position.z = THREE.MathUtils.lerp(6, 0.02, t)
    camera.fov = THREE.MathUtils.lerp(42, 150, t)
    camera.updateProjectionMatrix()
    group.scale.setScalar(THREE.MathUtils.lerp(1, 18, t))

    if (materialRef.current) {
      // Struts blow past the screen edges and thin out into a soft wash right as the page cuts,
      // instead of ending on a dense, static grid — smooths out the hand-off to the next route.
      materialRef.current.opacity = THREE.MathUtils.lerp(BASE_OPACITY, 0.15, t)
    }

    if (progressRef.current >= 1 && !hasEnteredRef.current) {
      hasEnteredRef.current = true
      onEnter()
    }
  })

  return (
    <group ref={groupRef}>
      <lineSegments2 geometry={geometry}>
        <lineMaterial
          ref={materialRef}
          color={STRUT_COLOR}
          linewidth={STRUT_THICKNESS}
          resolution={[size.width, size.height]}
          transparent
          opacity={BASE_OPACITY}
        />
      </lineSegments2>
    </group>
  )
}

export default function GeodesicDome() {
  const navigate = useNavigate()
  const [entering, setEntering] = useState(false)

  return (
    <div
      style={{ width: '100%', height: '100%', cursor: 'pointer' }}
      onClick={() => setEntering(true)}
    >
      <Canvas camera={{ position: [0, 0.4, 6], fov: 42 }} gl={{ alpha: true }}>
        <ambientLight intensity={1.2} />
        <DomeMesh entering={entering} onEnter={() => navigate('/dome')} />
      </Canvas>
    </div>
  )
}
