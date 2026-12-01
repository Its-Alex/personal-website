<script lang="ts">
  import MarkdownArticle from '#lib/MarkdownArticle.svelte'
  import { get } from '#lib/translations/index.js'

  const i18n = get()

  interface Props {
    data: {
      content: string
      meta: {
        title: string
      }
    }
  }

  const { data }: Props = $props()
</script>

<div class="mx-auto flex min-h-screen flex-col px-1 py-3 sm:w-7/8 sm:px-0 xl:w-1/2">
  <MarkdownArticle articleClass="flex-1 py-3" title={data?.meta?.title} html={data?.content} />
  <footer>
    <p class="pt-3 text-center text-sm text-gray-500">
      <!-- eslint-disable-next-line svelte/no-at-html-tags -->
      {@html i18n.t('common.report-note-error')}
    </p>
  </footer>
</div>
