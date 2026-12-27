import type { Product } from './products';
import { getFounder } from './founders';

export interface SeedComment {
  id: string;
  authorId: string;
  authorName: string;
  body: string;
  hoursAgo: number;
}

/** Builds a small, deterministic demo discussion for any product. */
export function getSeedComments(product: Product): SeedComment[] {
  if (product.isServerProduct) return [];
  const maker = getFounder(product.founderId);
  const makerFirst = maker.name.split(' ')[0];
  const tagline = product.tagline.replace(/[.]$/, '');
  const templates: Array<{ authorId: string; body: string; hoursAgo: number }> = [
    {
      authorId: 'f_lena',
      body: `Congrats on the launch, ${makerFirst}! “${tagline}” is a clear promise. I tried the flow and it took me less than a minute to understand what to do next.`,
      hoursAgo: 5,
    },
    {
      authorId: 'f_arjun',
      body: `The detail I like most is how focused ${product.name} is. It does one job and gets out of the way. Bookmarking this to try properly over the weekend.`,
      hoursAgo: 11,
    },
    {
      authorId: 'f_nia',
      body: `Small piece of feedback: the first screen could say a little more about what happens after I click the main button. Otherwise the experience feels quick and friendly.`,
      hoursAgo: 27,
    },
  ];

  return templates.map((template, index) => {
    const author = getFounder(template.authorId);
    return {
      id: `${product.id}_seed_${index + 1}`,
      authorId: author.id,
      authorName: author.name,
      body: template.body,
      hoursAgo: template.hoursAgo,
    };
  });
}
