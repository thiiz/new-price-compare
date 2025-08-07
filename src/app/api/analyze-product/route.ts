import { NextRequest, NextResponse } from 'next/server';
import { analyzeProductImage } from '@/lib/gemini';

export async function POST(request: NextRequest) {
  try {
    const { imageData, apiKey } = await request.json();

    if (!imageData || !apiKey) {
      return NextResponse.json(
        { error: 'Dados da imagem são obrigatórios' },
        { status: 400 }
      );
    }

    // Validar se é uma string base64 válida
    if (typeof imageData !== 'string') {
      return NextResponse.json(
        { error: 'Formato de imagem inválido' },
        { status: 400 }
      );
    }

    // Analisar produto com Gemini
    const analysis = await analyzeProductImage(imageData, apiKey);

    return NextResponse.json(analysis);
  } catch (error) {
    console.error('Erro na análise do produto:', error);

    // Tratar diferentes tipos de erro
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: 'Erro de configuração da API. Verifique a chave do Gemini.' },
          { status: 500 }
        );
      }

      if (error.message.includes('quota') || error.message.includes('limit')) {
        return NextResponse.json(
          { error: 'Limite de uso da API atingido. Tente novamente mais tarde.' },
          { status: 429 }
        );
      }

      if (error.message.includes('JSON')) {
        return NextResponse.json(
          { error: 'Erro ao processar resposta da análise. Tente novamente.' },
          { status: 500 }
        );
      }
    }

    return NextResponse.json(
      { error: 'Erro interno do servidor. Tente novamente mais tarde.' },
      { status: 500 }
    );
  }
}

export async function GET() {
  return NextResponse.json(
    { message: 'API de análise de produtos funcionando' },
    { status: 200 }
  );
}
