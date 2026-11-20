/**
 * FAQ items + their `FAQPage` JSON-LD node (block S6). One array feeds both the visible accordion
 * (`sections/Faq.astro`) and the schema, so question / answer strings are identical by
 * construction (Google requires the marked-up Q&A to be visible on the page).
 */
export interface FaqItem {
  question: string;
  /** Plain text (rendered as one `<p>`; the schema `Answer.text` is the same string). */
  answer: string;
}

interface FaqPageOptions {
  /** Absolute page URL (canonical). */
  url: string;
  items: ReadonlyArray<FaqItem>;
  /** `@id` of the page's WebPage node (`WebPageSchema`: `<url>#webpage`). */
  webPageId?: string;
}

export function faqPageNode({ url, items, webPageId = `${url}#webpage` }: FaqPageOptions) {
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    url,
    isPartOf: { '@id': webPageId },
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  };
}
