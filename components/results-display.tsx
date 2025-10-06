"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle2, Eye } from "lucide-react"
import type { CalculationResult, CalculationType } from "@/lib/miller-calculations"

interface ResultsDisplayProps {
  result: CalculationResult
  calculationType: CalculationType
}

export function ResultsDisplay({ result, calculationType }: ResultsDisplayProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Eye className="h-5 w-5" />
          Résultats
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
          <CheckCircle2 className="h-4 w-4" />
          <span>Calcul réussi</span>
        </div>

        <div className="space-y-2">
          <h3 className="text-sm font-medium text-muted-foreground">Indices simplifiés</h3>
          <div className="text-4xl font-bold text-center py-4 bg-muted rounded-lg">
            {calculationType === "direction" ? `[${result.simplified}]` : `(${result.simplified})`}
          </div>
        </div>

        <div className="space-y-3">
          <div className="bg-primary/10 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-primary mb-2">Famille cristallographique</h3>
            <p className="text-lg font-medium">
              {calculationType === "direction" ? `Direction [${result.simplified}]` : `Plan (${result.simplified})`}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-muted-foreground">Description</h3>
            <p className="text-sm leading-relaxed">{result.description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
