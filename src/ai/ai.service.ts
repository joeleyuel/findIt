import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

const CATEGORIES = [
  'electronics',
  'clothing',
  'bags',
  'documents',
  'accessories',
  'keys',
  'jewelry',
  'books',
  'other',
] as const;

type Category = (typeof CATEGORIES)[number];

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(private readonly configService: ConfigService) {}

  async suggestCategory(description: string) {
    const apiKey = this.configService.get<string>('AI_API_KEY');

    if (!apiKey) {
      return {
        category: this.fallbackCategory(description),
        source: 'fallback',
      };
    }

    try {
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(8000),
        body: JSON.stringify({
          model: this.configService.get<string>('AI_MODEL') ?? 'gpt-4.1-mini',
          instructions:
            `Classify a lost or found item into exactly one category: ${CATEGORIES.join(', ')}. Return only the category name, with no explanation.`,
          input: description,
          max_output_tokens: 30,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI provider returned status ${response.status}`);
      }

      const result: {
        output?: Array<{
          type?: string;
          content?: Array<{ type?: string; text?: string }>;
        }>;
      } = await response.json();

      const text = result.output
        ?.filter((item) => item.type === 'message')
        .flatMap((item) => item.content ?? [])
        .find((part) => part.type === 'output_text')
        ?.text?.trim().toLowerCase();

      const category = CATEGORIES.find((value) => value === text);

      if (!category) {
        throw new Error('AI returned an invalid category');
      }

      return { category, source: 'ai' };
    } catch (error) {
      this.logger.warn(
        `AI category suggestion failed; using fallback: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`,
      );

      return {
        category: this.fallbackCategory(description),
        source: 'fallback',
      };
    }
  }

  private fallbackCategory(description: string): Category {
    const text = description.toLowerCase();

    if (/phone|laptop|computer|tablet|charger|headphone|camera/.test(text))
      return 'electronics';

    if (/wallet|backpack|handbag|purse|suitcase/.test(text))
      return 'bags';

    if (/shirt|jacket|coat|shoe|dress|clothing/.test(text))
      return 'clothing';

    if (/passport|id card|identity card|document|certificate/.test(text))
      return 'documents';

    if (/key|keys/.test(text)) return 'keys';

    if (/ring|necklace|bracelet|earring|jewelry/.test(text))
      return 'jewelry';

    if (/watch|glasses|sunglasses|belt/.test(text))
      return 'accessories';

    if (/book|notebook|textbook/.test(text)) return 'books';

    return 'other';
  }
}
