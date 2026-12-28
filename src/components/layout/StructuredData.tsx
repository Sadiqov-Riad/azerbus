/** Facts about the page for search engines, as JSON-LD (schema.org). */
export default function StructuredData({ data }: { data: Record<string, unknown> }) {
  // `<` is escaped so that no text can close the script element.
  const json = JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c');
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
