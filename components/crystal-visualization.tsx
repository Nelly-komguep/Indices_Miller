"use client"

import { useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { OrbitControls, Line } from "@react-three/drei"
import * as THREE from "three"
import { Button } from "@/components/ui/button"
import { RotateCw, ZoomIn, ZoomOut, Download } from "lucide-react"
import type { MillerIndices, CalculationType } from "@/lib/miller-calculations"

interface CrystalVisualizationProps {
  indices: MillerIndices
  calculationType: CalculationType
  onExportImage?: () => void
}

function CrystalLattice({ indices, calculationType }: CrystalVisualizationProps) {
  const groupRef = useRef<THREE.Group>(null)
  const [autoRotate, setAutoRotate] = useState(false)

  useFrame(() => {
    if (autoRotate && groupRef.current) {
      groupRef.current.rotation.y += 0.005
    }
  })

  // Cube edges
  const cubeEdges = [
    // Bottom face
    [
      [-1, -1, -1],
      [1, -1, -1],
    ],
    [
      [1, -1, -1],
      [1, -1, 1],
    ],
    [
      [1, -1, 1],
      [-1, -1, 1],
    ],
    [
      [-1, -1, 1],
      [-1, -1, -1],
    ],
    // Top face
    [
      [-1, 1, -1],
      [1, 1, -1],
    ],
    [
      [1, 1, -1],
      [1, 1, 1],
    ],
    [
      [1, 1, 1],
      [-1, 1, 1],
    ],
    [
      [-1, 1, 1],
      [-1, 1, -1],
    ],
    // Vertical edges
    [
      [-1, -1, -1],
      [-1, 1, -1],
    ],
    [
      [1, -1, -1],
      [1, 1, -1],
    ],
    [
      [1, -1, 1],
      [1, 1, 1],
    ],
    [
      [-1, -1, 1],
      [-1, 1, 1],
    ],
  ]

  // Calculate direction vector
  const directionVector = [indices.h * 2, indices.k * 2, indices.l * 2]

  return (
    <group ref={groupRef}>
      {/* Cube edges */}
      {cubeEdges.map((edge, i) => (
        <Line key={i} points={edge as [number, number, number][]} color="#94a3b8" lineWidth={1} />
      ))}

      {/* Coordinate axes */}
      <Line
        points={[
          [0, 0, 0],
          [2, 0, 0],
        ]}
        color="#ef4444"
        lineWidth={3}
      />
      <Line
        points={[
          [0, 0, 0],
          [0, 2, 0],
        ]}
        color="#22c55e"
        lineWidth={3}
      />
      <Line
        points={[
          [0, 0, 0],
          [0, 0, 2],
        ]}
        color="#3b82f6"
        lineWidth={3}
      />

      {/* Direction vector */}
      {calculationType === "direction" && (
        <>
          <Line points={[[0, 0, 0], directionVector as [number, number, number]]} color="#8b5cf6" lineWidth={4} />
          <mesh position={directionVector as [number, number, number]}>
            <sphereGeometry args={[0.15, 16, 16]} />
            <meshStandardMaterial color="#8b5cf6" />
          </mesh>
        </>
      )}

      {/* Plane visualization */}
      {calculationType === "plane" && indices.h !== 0 && indices.k !== 0 && indices.l !== 0 && (
        <mesh rotation={[0, 0, 0]}>
          <planeGeometry args={[3, 3]} />
          <meshStandardMaterial color="#8b5cf6" transparent opacity={0.3} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Origin point */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.08, 16, 16]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>
    </group>
  )
}

export function CrystalVisualization({ indices, calculationType, onExportImage }: CrystalVisualizationProps) {
  const [rotation, setRotation] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const handleExportImage = () => {
    const canvas = document.querySelector("canvas")
    if (canvas) {
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob)
          const link = document.createElement("a")
          link.href = url
          link.download = `miller-indices-${indices.h}${indices.k}${indices.l}.png`
          link.click()
          URL.revokeObjectURL(url)
        }
      })
    }
  }

  return (
    <div className="space-y-4">
      <div className="h-[500px] bg-muted/30 rounded-lg border border-border overflow-hidden">
        <Canvas camera={{ position: [4, 4, 4], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1} />
          <CrystalLattice indices={indices} calculationType={calculationType} />
          <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />
        </Canvas>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setRotation(!rotation)}>
            <RotateCw className="h-4 w-4 mr-2" />
            Rotation
          </Button>
          <Button variant="outline" size="sm">
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm">
            <ZoomOut className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportImage}>
            <Download className="h-4 w-4 mr-2" />
            Exporter PNG
          </Button>
        </div>

        <div className="space-y-1 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full" />
            <span className="text-muted-foreground">Axe a</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full" />
            <span className="text-muted-foreground">Axe b</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full" />
            <span className="text-muted-foreground">Axe c</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-purple-500 rounded-full" />
            <span className="text-muted-foreground">Direction</span>
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          <div>
            <span className="font-medium">Indices:</span> [{indices.h}
            {indices.k}
            {indices.l}]
          </div>
          <div>
            <span className="font-medium">Type:</span> {calculationType === "direction" ? "Direction" : "Plan"}
          </div>
        </div>
      </div>
    </div>
  )
}
