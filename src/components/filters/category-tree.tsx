import { ChevronRightIcon } from 'lucide-react'
import { useLocale, useT } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import type { CategoryFacet } from '@/types'

interface CategoryTreeProps {
  categories: readonly CategoryFacet[]
  /** top-level category slug */
  category?: string
  subcategory?: string
  onChange: (next: { category?: string; subcategory?: string }) => void
  className?: string
}

/**
 * CategoryTree: "All categories", the top-level part categories with counts, and the
 * subcategories of the chosen one indented under it. Rows are 44px buttons with aria-pressed.
 */
function CategoryTree({
  categories,
  category,
  subcategory,
  onChange,
  className,
}: CategoryTreeProps) {
  const t = useT()
  const locale = useLocale()
  const name = (c: CategoryFacet) => (locale === 'rw' ? c.name.rw : c.name.en)
  const row = (active: boolean, depth: 0 | 1) =>
    cn(
      'flex min-h-11 w-full items-center gap-2 rounded-btn px-3 text-left text-body transition-colors duration-150 ease-out',
      depth === 1 && 'pl-8 text-small',
      active
        ? 'bg-gold-soft font-bold text-gold-ink'
        : 'text-ink-2 hover:bg-surface-2 hover:text-ink active:bg-gold-soft',
    )

  return (
    <ul
      data-slot="category-tree"
      aria-label={t('filters.parts.category')}
      className={cn('-mx-3 flex flex-col', className)}
    >
      <li>
        <button
          type="button"
          aria-pressed={!category}
          className={row(!category, 0)}
          onClick={() => onChange({})}
        >
          <span aria-hidden="true" className="size-4 shrink-0" />
          {t('filters.parts.allCategories')}
        </button>
      </li>
      {categories.map((c) => {
        const open = c.slug === category
        return (
          <li key={c.id}>
            <button
              type="button"
              aria-pressed={open && !subcategory}
              aria-expanded={c.children.length > 0 ? open : undefined}
              className={row(open && !subcategory, 0)}
              onClick={() => onChange(open && !subcategory ? {} : { category: c.slug })}
            >
              {c.children.length > 0 ? (
                <ChevronRightIcon
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className={cn(
                    'size-4 shrink-0 text-muted transition-transform duration-200',
                    open && 'rotate-90',
                  )}
                />
              ) : (
                <span aria-hidden="true" className="size-4 shrink-0" />
              )}
              <span className="flex-1 truncate">{name(c)}</span>
              <span className="text-small font-medium text-muted tabular-nums">{c.count}</span>
            </button>
            {open && c.children.length > 0 ? (
              <ul className="flex flex-col">
                {c.children.map((sub) => (
                  <li key={sub.id}>
                    <button
                      type="button"
                      aria-pressed={subcategory === sub.slug}
                      className={row(subcategory === sub.slug, 1)}
                      onClick={() =>
                        onChange({
                          category: c.slug,
                          subcategory: subcategory === sub.slug ? undefined : sub.slug,
                        })
                      }
                    >
                      <span className="flex-1 truncate">{name(sub)}</span>
                      <span className="text-small font-medium text-muted tabular-nums">
                        {sub.count}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

export { CategoryTree, type CategoryTreeProps }
