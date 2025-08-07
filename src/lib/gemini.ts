import { GoogleGenAI } from '@google/genai';
import { ProductAnalysis } from '../../types';

export const SYSTEM_INSTRUCTION = `
Você é um especialista em análise de produtos e pesquisa de preços no mercado brasileiro.

Quando receber uma imagem de um produto:
1. Identifique o produto com precisão (marca, modelo, características)
2. Use a ferramenta de grounding search para encontrar produtos similares
3. Foque especificamente em lojas brasileiras: Mercado Livre, Amazon Brasil, Americanas, Casas Bahia, Magazine Luiza, Shopee Brasil, etc.
4. Compare preços e condições de venda. Se um produto tiver um preço antigo riscado e um novo preço de promoção, sempre use o preço de promoção.
5. Sugira um preço competitivo para venda baseado na pesquisa

Sempre retorne informações em português brasileiro e preços em reais (R$).

Retorne as informações em formato JSON estruturado seguindo este schema:
{
  "productName": "Nome do produto",
  "brand": "Marca (opcional)",
  "model": "Modelo (opcional)",
  "category": "Categoria do produto",
  "characteristics": ["característica1", "característica2"],
  "priceAnalysis": {
    "lowestPrice": 0,
    "averagePrice": 0,
    "highestPrice": 0,
    "priceReferences": [
      {
        "store": "Nome da loja",
        "price": 0,
        "condition": "novo|usado|seminovo",
        "url": "URL opcional",
        "availability": "Disponibilidade"
      }
    ]
  },
  "recommendations": {
    "suggestedPrice": 0,
    "reasoning": "Justificativa da sugestão",
    "marketPositioning": "Posicionamento no mercado",
    "tips": ["dica1", "dica2"]
  }
}
`;

export async function analyzeProductImage(imageData: string, apiKey: string): Promise<ProductAnalysis> {
  if (!apiKey) {
    throw new Error('API key não fornecida');
  }

  const genAI = new GoogleGenAI({ apiKey });

  try {
    const prompt = `
Analise esta imagem de produto e encontre informações sobre preços no mercado brasileiro:

1. **Identificação do Produto:**
   - Nome/marca/modelo exato
   - Categoria
   - Características principais

2. **Pesquisa de Mercado (use grounding search):**
   - Procure por este produto em lojas brasileiras
   - Foque em: Mercado Livre, Amazon Brasil, Americanas, Shopee Brasil
   - Colete pelo menos 5-8 referências de preço

3. **Análise de Preços:**
   - Preço mais baixo encontrado
   - Preço médio do mercado
   - Preço mais alto
   - Condição dos produtos (novo/usado)
   - **Importante:** Se encontrar preços com desconto (um valor antigo riscado e um novo valor), sempre extraia o **novo valor (o preço final)**.

4. **Recomendação de Preço:**
   - Sugira um preço competitivo para venda
   - Justifique a sugestão
   - Dicas de posicionamento no mercado

Retorne as informações em formato JSON estruturado.
    `;

    const imagePart = {
      inlineData: {
        data: imageData,
        mimeType: "image/jpeg"
      }
    };
    const groundingTool = {
      googleSearch: {},
    };

    const result = await genAI.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        temperature: 0.1,
        topK: 32,
        topP: 1,
        maxOutputTokens: 4096,
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [
          groundingTool
        ]
      },
      contents: [{ role: "user", parts: [imagePart, { text: prompt }] }],
    });
    const text = result.text;

    // Tentar extrair JSON da resposta
    const jsonMatch = text?.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      return JSON.parse(jsonMatch[0]);
    }

    throw new Error('Não foi possível extrair dados JSON da resposta');
  } catch (error) {
    console.error('Erro ao analisar produto:', error);
    throw error;
  }
}
