import type { ArticleMetadata } from '#lib/types/articles.js'

const ARTICLES_DIRECTORY = '/src/routes/blog/articles/'

export function articleSlugFromPath(path: string): string {
  return path.slice(ARTICLES_DIRECTORY.length).replace(/\.md$/, '').replaceAll('_', '/')
}

export function toArticleMetadata(
  metadata: Record<string, unknown>,
  slug: string
): ArticleMetadata | null {
  if (
    typeof metadata.title !== 'string' ||
    typeof metadata.description !== 'string' ||
    typeof metadata.publishDate !== 'string' ||
    typeof metadata.lastUpdateDate !== 'string' ||
    typeof metadata.published !== 'boolean'
  ) {
    return null
  }

  return {
    title: metadata.title,
    description: metadata.description,
    published: metadata.published,
    slug,
    publishDate: new Date(metadata.publishDate),
    lastUpdateDate: new Date(metadata.lastUpdateDate)
  }
}
