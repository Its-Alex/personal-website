<script lang="ts">
  import MarkdownArticle from '#lib/MarkdownArticle.svelte'

  import type { PageData } from './$types'

  interface Props {
    data: PageData
  }

  const { data }: Props = $props()
</script>

<div class="mx-auto">
  <navbar>
    <h1 class="my-20 text-2xl font-bold">{data?.meta?.title}</h1>
  </navbar>
  <MarkdownArticle html={data.content} />
</div>
