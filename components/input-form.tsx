"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Calculator, Download, Printer } from "lucide-react"
import type { MillerIndices, CalculationType } from "@/lib/miller-calculations"

interface InputFormProps {
  onCalculate: (indices: MillerIndices, type: CalculationType, color?: string) => void
  initialIndices: MillerIndices
  initialType: CalculationType
  onExport?: (format: "json" | "csv") => void
  onPrint?: () => void
}

// Plane colors
const PLANE_COLORS = [
  "#ff5555", "#55aaff", "#55ff55", "#ffaa00", "#cc55ff", "#00ddcc", "#ff66aa", "#9999ff"
]
const getRandomColor = () => PLANE_COLORS[Math.floor(Math.random() * PLANE_COLORS.length)]

export function InputForm({
  onCalculate,
  initialIndices,
  initialType,
  onExport,
  onPrint,
}: InputFormProps) {
  const [h, setH] = useState(initialIndices.h.toString())
  const [k, setK] = useState(initialIndices.k.toString())
  const [l, setL] = useState(initialIndices.l.toString())
  const [calculationType, setCalculationType] = useState<CalculationType>(initialType)

  const handleCalculate = () => {
    const indices: MillerIndices = {
      h: Number(h) || 0,
      k: Number(k) || 0,
      l: Number(l) || 0,
    }

    const color = calculationType === "plane" ? getRandomColor() : undefined
    onCalculate(indices, calculationType, color)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Saisie des Indices
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="h">Indice h</Label>
            <Input
              id="h"
              type="number"
              value={h}
              onChange={(e) => setH(e.target.value)}
              className="text-center text-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="k">Indice k</Label>
            <Input
              id="k"
              type="number"
              value={k}
              onChange={(e) => setK(e.target.value)}
              className="text-center text-lg"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="l">Indice l</Label>
            <Input
              id="l"
              type="number"
              value={l}
              onChange={(e) => setL(e.target.value)}
              className="text-center text-lg"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label>Type de calcul</Label>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant={calculationType === "direction" ? "default" : "outline"}
              onClick={() => setCalculationType("direction")}
              className="w-full"
            >
              Direction [hkl]
            </Button>

            <Button
              variant={calculationType === "plane" ? "default" : "outline"}
              onClick={() => setCalculationType("plane")}
              className="w-full"
            >
              Plan (hkl)
            </Button>
          </div>
        </div>

        <div className="flex gap-2">
          <Button onClick={handleCalculate} className="flex-1">
            <Calculator className="h-4 w-4 mr-2" />
            Calculer
          </Button>

          <Button variant="outline" size="icon" onClick={onPrint} title="Imprimer">
            <Printer className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={() => onExport?.("json")}
            title="Exporter JSON"
          >
            <Download className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
