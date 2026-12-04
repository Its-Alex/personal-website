import type { RequestHandler } from './$types.js'

export const prerender = true

const CONTENT = `# Alexandre Marre

> Personal site of Alexandre Marre, a software engineer working on software craftsmanship, open source and DevOps, with a radar of the technologies he works with.

The site exists in English and French; /en/ and /fr/ hold the same content in each language. The blog under /blog/ and the notes under /notes/ are intentionally excluded from indexing and are not listed here.

## Pages

- [Home](https://itsalex.fr/en/): who he is, what he works on, links to his resume and social profiles.
- [Accueil](https://itsalex.fr/fr/): the same page in French.
- [Tech radar](https://itsalex.fr/tech-radar): his opinion on languages, infrastructure, tools and platforms, in Love / Like / Trying / Avoid rings.

## Optional

- [Resume (English)](https://github.com/Its-Alex/resume/releases/download/latest/resume_en.pdf)
- [Curriculum (French)](https://github.com/Its-Alex/resume/releases/download/latest/resume_fr.pdf)
- [GitHub](https://github.com/Its-Alex/)
- [LinkedIn](https://www.linkedin.com/in/its-alex/)
- [Mastodon](https://piaille.fr/@itsalex)
`

export const GET: RequestHandler = () =>
  new Response(CONTENT, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
