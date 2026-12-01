import { error } from '@sveltejs/kit'
import matter from 'gray-matter'

import { articleSlugFromPath, toArticleMetadata } from '#lib/articles.js'
import { renderMarkdown } from '#lib/markdown.js'

import type { PageServerLoad, PageServerLoadEvent } from './$types.js'

export const prerender = true

const articleSourcesBySlug = new Map(
  Object.entries(
    import.meta.glob<string>('/src/routes/blog/articles/**/*.md', {
      query: '?raw',
      import: 'default'
    })
  ).map(([path, loadSource]) => [articleSlugFromPath(path), loadSource])
)

export async function entries(): Promise<Array<{ slug: string }>> {
  const publishedSlugs: Array<{ slug: string }> = []

  for (const [slug, loadSource] of articleSourcesBySlug) {
    if (toArticleMetadata(matter(await loadSource()).data, slug)?.published) {
      publishedSlugs.push({ slug })
    }
  }

  return publishedSlugs
}

export const load: PageServerLoad = async ({ params }: PageServerLoadEvent) => {
  const slug = Array.isArray(params.slug) ? params.slug.join('/') : (params.slug ?? '')
  const loadSource = articleSourcesBySlug.get(slug)

  if (loadSource === undefined) {
    error(404)
  }

  const { data, content } = matter(await loadSource())
  const article = toArticleMetadata(data, slug)

  if (article === null || !article.published) {
    error(404)
  }

  return { content: await renderMarkdown(content), meta: article }
}
