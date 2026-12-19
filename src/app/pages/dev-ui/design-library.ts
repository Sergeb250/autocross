export type Entry = { id: string; group: string; name: string; variants?: number }
type Library = {
  file: string
  components: Entry[]
  pages: Entry[]
  variables: { group: string; name: string; light: string; dark: string }[]
}

// The design exports are local to workspaces with access to the original file.
const libraries = import.meta.glob<Library>('./untitled-reference.json', {
  eager: true,
  import: 'default',
})
export const library = libraries['./untitled-reference.json']
