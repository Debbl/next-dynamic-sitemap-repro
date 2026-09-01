export const dynamic = 'force-static'

export function generateStaticParams() {
  return [{ lang: 'en' }, { lang: 'zh' }]
}

export default function sitemap() {
  return [
    {
      url: 'https://example.com/',
      lastModified: new Date('2026-01-01'),
    },
  ]
}
