"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { InputForm } from "@/components/input-form"
import { ResultsDisplay } from "@/components/results-display"
import { CrystalVisualization } from "@/components/crystal-visualization"
import { calculateMillerIndices, type MillerIndices, type CalculationType } from "@/lib/miller-calculations"

export function MillerIndicesCalculator() {
  const [indices, setIndices] = useState<MillerIndices>({ h: 1, k: 0, l: 0 })
  const [calculationType, setCalculationType] = useState<CalculationType>("direction")
  const [result, setResult] = useState(calculateMillerIndices(indices, "direction"))

  const handleCalculate = (newIndices: MillerIndices, type: CalculationType) => {
    setIndices(newIndices)
    setCalculationType(type)
    const calculatedResult = calculateMillerIndices(newIndices, type)
    setResult(calculatedResult)
  }

  const handleExportJSON = () => {
    const data = {
      indices,
      calculationType,
      result,
      timestamp: new Date().toISOString(),
    }
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `miller-indices-${indices.h}${indices.k}${indices.l}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleExportCSV = () => {
    const csv = `h,k,l,type,simplified,description\n${indices.h},${indices.k},${indices.l},${calculationType},${result.simplified},"${result.description}"`
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `miller-indices-${indices.h}${indices.k}${indices.l}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="container mx-auto p-4 lg:p-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-foreground mb-2">Calculateur d'Indices de Miller</h1>
        <p className="text-muted-foreground">
          Application éducative pour la cristallographie - Saisissez les indices de Miller pour générer les directions
          et plans cristallographiques
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <InputForm
          onCalculate={handleCalculate}
          initialIndices={indices}
          initialType={calculationType}
          onExport={handleExportJSON}
          onPrint={handlePrint}
        />
        <ResultsDisplay result={result} calculationType={calculationType} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="text-xl">Visualisation 3D</span>
            <span className="text-sm font-normal text-primary bg-primary/10 px-3 py-1 rounded-full">
              {calculationType === "direction" ? `Direction [${result.simplified}]` : `Plan (${result.simplified})`}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <CrystalVisualization indices={indices} calculationType={calculationType} />
        </CardContent>
      </Card>
    </div>
  )
}
