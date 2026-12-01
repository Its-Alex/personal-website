<script lang="ts">
  interface Props {
    html: string
    title?: string
    articleClass?: string
  }

  let { html, title, articleClass = '' }: Props = $props()
</script>

<article class={['prose max-w-none', articleClass]}>
  {#if title}
    <h1>{title}</h1>
  {/if}
  <!-- eslint-disable-next-line svelte/no-at-html-tags -->
  {@html html}
</article>
