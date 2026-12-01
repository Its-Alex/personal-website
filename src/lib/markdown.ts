import rehypeSanitize from 'rehype-sanitize'
import rehypeSlug from 'rehype-slug'
import rehypeStringify from 'rehype-stringify'
import remarkGfm from 'remark-gfm'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { unified } from 'unified'

import { getHighlighter, rehypeShikiFromHighlighter } from '#lib/highlighter.js'

export async function renderMarkdown(markdown: string): Promise<string> {
  const processed = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSanitize)
    .use(rehypeSlug)
    .use(rehypeShikiFromHighlighter, await getHighlighter(), {
      inline: 'tailing-curly-colon',
      theme: 'dracula',
      lazy: true,
      fallbackLanguage: 'text'
    })
    .use(rehypeStringify)
    .process(markdown)

  return String(processed)
}
