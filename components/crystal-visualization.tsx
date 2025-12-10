"use client"

import { useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Line } from "@react-three/drei"
import * as THREE from "three"
import { Button } from "@/components/ui/button"
import { RotateCw, ZoomIn, ZoomOut, Download } from "lucide-react"
import type { MillerIndices, CalculationType } from "@/lib/miller-calculations"

// -------------------------------
// Create visible plane clipped to cube
// -------------------------------
function createMillerPlane(indices: MillerIndices, color = "#8b5cf6") {
  const size = 2
  const { h, k, l } = indices

  // Ignore planes with all zero indices
  if (h === 0 && k === 0 && l === 0) return null

  // Plane equation: h*x + k*y + l*z = size (scale so plane intersects cube)
  const plane = new THREE.Plane(new THREE.Vector3(h, k, l).normalize(), -1)

  // Cube vertices (0,0,0) -> (size,size,size)
  const cubeVerts: THREE.Vector3[] = []
  for (let x of [0, size])
    for (let y of [0, size])
      for (let z of [0, size])
        cubeVerts.push(new THREE.Vector3(x, y, z))

  // Cube edges as pairs of indices
  const edges: [number, number][] = [
    [0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],
    [4,5],[4,6],[5,7],[6,7]
  ]

  // Find intersection points of plane with cube edges
  const points: THREE.Vector3[] = []
  for (const [i1,i2] of edges) {
    const v1 = cubeVerts[i1]
    const v2 = cubeVerts[i2]
    const line = new THREE.Line3(v1, v2)
    const intersect = new THREE.Vector3()
    if (plane.intersectLine(line, intersect)) {
      // only keep points inside cube bounds
      if (intersect.x >= 0 && intersect.x <= size &&
          intersect.y >= 0 && intersect.y <= size &&
          intersect.z >= 0 && intersect.z <= size) {
        points.push(intersect.clone())
      }
    }
  }

  if (points.length < 3) return null

  // Compute convex hull to properly order points
  const geometry = new THREE.BufferGeometry()
  const positions: number[] = []

  // Use simple 3D convex hull: project points onto plane normal
  const normal = new THREE.Vector3(h, k, l).normalize()
  const center = points.reduce((acc, p) => acc.add(p), new THREE.Vector3()).multiplyScalar(1/points.length)
  const u = new THREE.Vector3()
  const v = new THREE.Vector3()
  // Build orthonormal basis
  u.crossVectors(new THREE.Vector3(0,1,0), normal)
  if (u.length() < 0.01) u.set(1,0,0)
  u.normalize()
  v.crossVectors(normal, u).normalize()

  // Project points to 2D plane to sort CCW
  const projected = points.map(p=>{
    const relative = p.clone().sub(center)
    return {p, x: relative.dot(u), y: relative.dot(v)}
  })
  projected.sort((a,b)=>Math.atan2(a.y,a.x)-Math.atan2(b.y,b.x))

  // Triangulate fan from first point
  const first = projected[0].p
  for (let i=1;i<projected.length-1;i++){
    const p1 = projected[i].p
    const p2 = projected[i+1].p
    positions.push(
      first.x, first.y, first.z,
      p1.x, p1.y, p1.z,
      p2.x, p2.y, p2.z
    )
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(positions),3))

  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} opacity={0.4} transparent side={THREE.DoubleSide} />
    </mesh>
  )
}


// -------------------------------
// Crystal lattice
// -------------------------------
function CrystalLattice({
  indices,
  calculationType,
  autoRotate,
  showAllPlanes = false,
  previousPlanes = [],
  planeColor
}: {
  indices: MillerIndices
  calculationType: CalculationType
  autoRotate?: boolean
  showAllPlanes?: boolean
  previousPlanes?: MillerIndices[]
  planeColor?: string
}) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame(() => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += 0.01
    }
  })

  const edges = [
    [[0,0,0],[2,0,0]], [[2,0,0],[2,0,2]], [[2,0,2],[0,0,2]], [[0,0,2],[0,0,0]],
    [[0,2,0],[2,2,0]], [[2,2,0],[2,2,2]], [[2,2,2],[0,2,2]], [[0,2,2],[0,2,0]],
    [[0,0,0],[0,2,0]], [[2,0,0],[2,2,0]], [[2,0,2],[2,2,2]], [[0,0,2],[0,2,2]],
  ]

  const dirVec: [number,number,number] = [indices.h, indices.k, indices.l]

  return (
    <group ref={groupRef}>
      {edges.map((e,i)=><Line key={i} points={e} color="#cbd5e1" lineWidth={1} />)}

      <Line points={[[0,0,0],[2,0,0]]} color="#ef4444" lineWidth={3} />
      <Line points={[[0,0,0],[0,2,0]]} color="#22c55e" lineWidth={3} />
      <Line points={[[0,0,0],[0,0,2]]} color="#3b82f6" lineWidth={3} />

      {calculationType==="direction" && (
        <>
          <Line points={[[0,0,0],dirVec]} color="#8b5cf6" lineWidth={4} />
          <mesh position={dirVec}>
            <sphereGeometry args={[0.12,16,16]} />
            <meshStandardMaterial color="#8b5cf6"/>
          </mesh>
        </>
      )}

      {calculationType==="plane" && createMillerPlane(indices, planeColor)}

      {showAllPlanes && previousPlanes.map((p,i)=>
        <group key={i}>{createMillerPlane(p, "#a855f7")}</group>
      )}

      <mesh position={[0,0,0]}>
        <sphereGeometry args={[0.1,16,16]} />
        <meshStandardMaterial color="#64748b"/>
      </mesh>
    </group>
  )
}

// -------------------------------
// Main component
// -------------------------------
export function CrystalVisualization({
  indices,
  calculationType,
  previousPlanes = [],
  showAllPlanes = false,
  planeColor
}: {
  indices: MillerIndices
  calculationType: CalculationType
  previousPlanes?: MillerIndices[]
  showAllPlanes?: boolean
  planeColor?: string
}) {
  const [rotation,setRotation] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const handleExportImage = () => {
    const canvas = canvasRef.current
    if(!canvas) return
    canvas.toBlob(blob=>{
      if(!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `miller-plane-${indices.h}${indices.k}${indices.l}.png`
      a.click()
      URL.revokeObjectURL(url)
    })
  }

  return (
    <div className="space-y-4">
      <div className="h-[500px] bg-muted/30 rounded-lg border overflow-hidden">
        <Canvas ref={canvasRef} gl={{preserveDrawingBuffer:true}} camera={{position:[5,5,5],fov:50}}>
          <ambientLight intensity={0.5}/>
          <pointLight position={[10,10,10]} intensity={1}/>
          <CrystalLattice
            indices={indices}
            calculationType={calculationType}
            autoRotate={rotation}
            previousPlanes={previousPlanes}
            showAllPlanes={showAllPlanes}
            planeColor={planeColor}
          />
          <OrbitControls />
        </Canvas>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={()=>setRotation(!rotation)}>
            <RotateCw className="h-4 w-4 mr-2"/>
            Rotation
          </Button>
          <Button variant="outline" size="sm"><ZoomIn className="h-4 w-4"/></Button>
          <Button variant="outline" size="sm"><ZoomOut className="h-4 w-4"/></Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <Download className="h-4 w-4 mr-2"/>
            Export PNG
          </Button>
        </div>
        <div className="text-sm text-muted-foreground">
          <div><strong>Indices:</strong> ({indices.h} {indices.k} {indices.l})</div>
          <div><strong>Mode:</strong> {calculationType==="direction"?"Direction":"Plan"}</div>
        </div>
      </div>
    </div>
  )
}