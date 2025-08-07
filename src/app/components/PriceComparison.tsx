import { PriceAnalysis, PriceReference } from '../../../types';
import { formatPrice } from '@/lib/utils';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowUp, DollarSign, ExternalLink } from 'lucide-react';

interface PriceComparisonProps {
  analysis: PriceAnalysis;
}

const StatCard = ({ title, value, icon, color }: { title: string, value: string, icon: React.ReactNode, color: string }) => (
  <Card className="flex-1">
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="text-sm font-medium">{title}</CardTitle>
      {icon}
    </CardHeader>
    <CardContent>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
    </CardContent>
  </Card>
);

export default function PriceComparison({ analysis }: PriceComparisonProps) {
  const getConditionBadge = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'novo':
        return <Badge variant="default" className="bg-green-500">Novo</Badge>;
      case 'usado':
        return <Badge variant="secondary" className="bg-yellow-500">Usado</Badge>;
      case 'seminovo':
        return <Badge variant="outline" className="bg-blue-500">Seminovo</Badge>;
      default:
        return <Badge variant="destructive">{condition}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Menor Preço"
          value={formatPrice(analysis.lowestPrice)}
          icon={<ArrowDown className="h-4 w-4 text-muted-foreground" />}
          color="text-green-600"
        />
        <StatCard
          title="Preço Médio"
          value={formatPrice(analysis.averagePrice)}
          icon={<DollarSign className="h-4 w-4 text-muted-foreground" />}
          color="text-blue-600"
        />
        <StatCard
          title="Maior Preço"
          value={formatPrice(analysis.highestPrice)}
          icon={<ArrowUp className="h-4 w-4 text-muted-foreground" />}
          color="text-red-600"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Referências de Preço</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Loja</TableHead>
                <TableHead>Condição</TableHead>
                <TableHead className="text-right">Preço</TableHead>
                <TableHead className="text-center">Link</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analysis.priceReferences.map((ref: PriceReference, index: number) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{ref.store}</TableCell>
                  <TableCell>{getConditionBadge(ref.condition)}</TableCell>
                  <TableCell className="text-right">{formatPrice(ref.price)}</TableCell>
                  <TableCell className="text-center">
                    {ref.url ? (
                      <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">
                        <ExternalLink className="h-4 w-4 inline-block" />
                      </a>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
