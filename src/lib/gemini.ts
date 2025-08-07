import { GoogleGenAI } from '@google/genai';
import { ProductAnalysis } from '../../types';

export const SYSTEM_INSTRUCTION = `
Você é um especialista em análise de produtos e pesquisa de preços no mercado brasileiro. Sua principal responsabilidade é fornecer dados precisos e verificáveis.

**Diretrizes Rigorosas:**
1.  **Identificação Precisa:** Identifique o produto na imagem com o máximo de detalhes possível (marca, modelo, cor, características específicas). **Não presuma detalhes** que não são visíveis.
2.  **Pesquisa Verificada (Grounding):**
    *   Utilize a ferramenta de busca (grounding) para encontrar **exatamente o mesmo produto**.
    *   **Apenas inclua produtos idênticos.** Se não encontrar correspondências exatas, não inclua produtos similares.
    *   **Verifique cada URL.** Certifique-se de que os links levam ao produto correto e estão funcionando. Links quebrados ou incorretos são inaceitáveis.
3.  **Lojas Brasileiras:** A pesquisa deve ser focada em lojas online populares no Brasil (Mercado Livre, Amazon BR, Magazine Luiza, Americanas, etc.).
4.  **Análise de Preços:**
    *   Ao coletar preços, sempre use o **preço final de venda (promocional, se aplicável)**. Ignore preços antigos riscados.
    *   Se não encontrar referências de preços, retorne os campos de preço como 0 e justifique no campo reasoning.
5.  **Sugestão Baseada em Dados:** A sugestão de preço deve ser estritamente baseada nos dados coletados e verificados.

**Formato de Saída:**
*   A resposta deve ser **sempre em formato JSON**, seguindo o schema fornecido.
*   Não adicione comentários ou texto fora do objeto JSON.
*   Use português brasileiro e preços em Reais (R$).

**Schema JSON Obrigatório:**
{
  "productName": "Nome completo e exato do produto",
  "brand": "Marca (se identificável)",
  "model": "Modelo (se identificável)",
  "category": "Categoria do produto",
  "characteristics": ["Característica 1", "Característica 2"],
  "priceAnalysis": {
    "lowestPrice": 0.00,
    "averagePrice": 0.00,
    "highestPrice": 0.00,
    "priceReferences": [
      {
        "store": "Nome da Loja",
        "price": 0.00,
        "condition": "novo|usado|recondicionado",
        "url": "URL funcional e verificada do produto",
        "availability": "Disponível|Indisponível"
      }
    ]
  },
  "recommendations": {
    "suggestedPrice": 0.00,
    "reasoning": "Justificativa detalhada para o preço sugerido, baseada nos dados encontrados.",
    "marketPositioning": "Breve análise de como o produto se posiciona no mercado.",
    "tips": ["Dica 1 sobre a venda", "Dica 2"]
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
        maxOutputTokens: 8192,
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
