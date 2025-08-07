import { ProductAnalysis as ProductAnalysisType } from '../../../types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tag, List, BarChart, Lightbulb } from 'lucide-react';

interface ProductAnalysisProps {
  analysis: ProductAnalysisType;
}

export default function ProductAnalysis({ analysis }: ProductAnalysisProps) {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Tag className="h-5 w-5 text-blue-600" />
            Identificação do Produto
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <h2 className="text-2xl font-bold">{analysis.productName}</h2>
          <div className="flex flex-wrap gap-2">
            {analysis.brand && <Badge variant="secondary">Marca: {analysis.brand}</Badge>}
            {analysis.model && <Badge variant="secondary">Modelo: {analysis.model}</Badge>}
            <Badge variant="outline">Categoria: {analysis.category}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <List className="h-5 w-5 text-green-600" />
            Características Principais
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc list-inside space-y-1">
            {analysis.characteristics.map((char: string, index: number) => (
              <li key={index}>{char}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            Recomendações de Preço
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-lg font-semibold">Preço Sugerido:</p>
            <p className="text-3xl font-bold text-green-600">{analysis.recommendations.suggestedPrice}</p>
          </div>
          <div>
            <p className="font-semibold">Justificativa:</p>
            <p className="text-gray-700">{analysis.recommendations.reasoning}</p>
          </div>
          <div>
            <p className="font-semibold">Posicionamento de Mercado:</p>
            <p className="text-gray-700">{analysis.recommendations.marketPositioning}</p>
          </div>
          <div>
            <p className="font-semibold">Dicas Adicionais:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              {analysis.recommendations.tips.map((tip: string, index: number) => (
                <li key={index}>{tip}</li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
