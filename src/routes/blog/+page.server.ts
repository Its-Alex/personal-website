import matter from 'gray-matter'

import { articleSlugFromPath, toArticleMetadata } from '#lib/articles.js'
import type { ArticleMetadata } from '#lib/types/articles.js'

const articleSources = import.meta.glob<string>('/src/routes/blog/articles/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true
})

export function load(): { articles: ArticleMetadata[] } {
  const articles = Object.entries(articleSources)
    .map(([path, source]) => toArticleMetadata(matter(source).data, articleSlugFromPath(path)))
    .filter((article): article is ArticleMetadata => article !== null && article.published)
    .sort((first, second) => second.publishDate.getTime() - first.publishDate.getTime())

  return { articles }
}
