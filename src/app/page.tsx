'use client';

import { useState, useEffect } from 'react';
import { KeyRound } from 'lucide-react';
import ImageUploader from './components/ImageUploader';
import ProductAnalysis from './components/ProductAnalysis';
import PriceComparison from './components/PriceComparison';
import LoadingSpinner from './components/LoadingSpinner';
import { ImageUploadState, AnalysisState, ProductAnalysis as ProductAnalysisType } from '../../types';
import { Github, Info, RefreshCw } from 'lucide-react';
import { ThemeToggleButton } from './components/ThemeToggleButton';
import { compressImage } from '@/lib/utils';

export default function HomePage() {
  const [imageState, setImageState] = useState<ImageUploadState>({
    file: null,
    preview: null,
    isUploading: false,
    error: null,
  });

  const [analysisState, setAnalysisState] = useState<AnalysisState>({
    isLoading: false,
    error: null,
    result: null,
  });

  const [apiKey, setApiKey] = useState<string>('');

  useEffect(() => {
    const storedApiKey = localStorage.getItem('geminiApiKey');
    if (storedApiKey) {
      setApiKey(storedApiKey);
    }
  }, []);

  const handleApiKeyChange = (newApiKey: string) => {
    setApiKey(newApiKey);
    localStorage.setItem('geminiApiKey', newApiKey);
  };

  const handleImageSelect = async (imageData: string, file: File) => {
    setImageState({
      file,
      preview: URL.createObjectURL(file),
      isUploading: true,
      error: null,
    });
    setAnalysisState({ isLoading: true, error: null, result: null });

    try {
      if (!apiKey) {
        setAnalysisState({ isLoading: false, error: 'Por favor, insira sua API Key do Gemini.', result: null });
        return;
      }
      const response = await fetch('/api/analyze-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageData, apiKey }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Falha na análise do produto');
      }

      const result: ProductAnalysisType = await response.json();
      setAnalysisState({ isLoading: false, error: null, result });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido';
      setAnalysisState({ isLoading: false, error: errorMessage, result: null });
    } finally {
      setImageState((prev: ImageUploadState) => ({ ...prev, isUploading: false }));
    }
  };

  const handleRegenerate = async () => {
    if (!imageState.file) return;

    setAnalysisState({ isLoading: true, error: null, result: null });
    try {
      if (!apiKey) {
        setAnalysisState({ isLoading: false, error: 'Por favor, insira sua API Key do Gemini.', result: null });
        return;
      }
      const imageData = await compressImage(imageState.file);
      const response = await fetch('/api/analyze-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageData, apiKey }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Falha na análise do produto');
      }

      const result: ProductAnalysisType = await response.json();
      setAnalysisState({ isLoading: false, error: null, result });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido';
      setAnalysisState({ isLoading: false, error: errorMessage, result: null });
    }
  };

  const handleClear = () => {
    setImageState({ file: null, preview: null, isUploading: false, error: null });
    setAnalysisState({ isLoading: false, error: null, result: null });
    if (imageState.preview) {
      URL.revokeObjectURL(imageState.preview);
    }
  };

  return (
    <div className="min-h-screen">
      <header className="shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold">Price Finder AI</h1>
          <div className="flex items-center gap-4">
            <ThemeToggleButton />
            <a
              href="https://github.com/thiiz/price-compare"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
            >
              <Github className="h-5 w-5" />
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="p-6 rounded-lg shadow-md mb-8">
            <h2 className="text-xl font-semibold mb-4">1. Insira sua API Key do Google Gemini</h2>
            <div className="relative mb-6">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="password"
                value={apiKey}
                onChange={(e) => handleApiKeyChange(e.target.value)}
                placeholder="Cole sua API Key aqui"
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <h2 className="text-xl font-semibold mb-4">2. Envie a imagem do produto</h2>
            <ImageUploader
              onImageSelect={handleImageSelect}
              uploadState={imageState}
              onClear={handleClear}
            />
          </div>

          {analysisState.isLoading && (
            <div className="flex justify-center my-8">
              <LoadingSpinner text="Analisando produto, isso pode levar alguns segundos..." />
            </div>
          )}

          {analysisState.error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-8" role="alert">
              <strong className="font-bold">Erro: </strong>
              <span className="block sm:inline">{analysisState.error}</span>
            </div>
          )}

          {analysisState.result && (
            <div className="space-y-8">
              <div className="p-6 rounded-lg shadow-md">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-semibold">3. Análise do Produto</h2>
                  <button
                    onClick={handleRegenerate}
                    className="p-2 text-muted-foreground hover:text-blue-600 rounded-full transition-colors"
                    title="Analisar novamente"
                  >
                    <RefreshCw className="h-5 w-5" />
                  </button>
                </div>
                <ProductAnalysis analysis={analysisState.result} />
              </div>
              <div className="p-6 rounded-lg shadow-md">
                <h2 className="text-xl font-semibold mb-4">4. Comparativo de Preços</h2>
                <PriceComparison analysis={analysisState.result.priceAnalysis} />
              </div>
            </div>
          )}

          {!analysisState.isLoading && !analysisState.result && (
            <div className="text-center text-gray-500 py-8">
              <Info className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aguardando imagem</h3>
              <p className="mt-1 text-sm text-gray-500">Os resultados da análise aparecerão aqui.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-12 py-6">
        <div className="container mx-auto text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Price Finder AI. Todos os direitos reservados.</p>
          <p className="text-sm mt-1">
            Desenvolvido com Next.js, Gemini e Tailwind CSS.
          </p>
        </div>
      </footer>
    </div>
  );
}
