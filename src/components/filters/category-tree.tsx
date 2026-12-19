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
 * subcategories of the chosen one indented under it. Rows are 44px buttons with aria-pressed,
 * styled like Untitled navigation items (the chosen row is gray-50 with a black label).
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
      'flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-left text-sm font-medium transition-colors duration-100 ease-linear',
      depth === 1 && 'pl-8',
      active ? 'bg-surface-3 font-semibold text-ink' : 'text-ink-2 hover:bg-surface-2 hover:text-ink',
    )

  return (
    <ul
      data-slot="category-tree"
      aria-label={t('filters.parts.category')}
      className={cn('-mx-2.5 flex flex-col gap-0.5', className)}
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
                  strokeWidth={2}
                  className={cn(
                    'size-4 shrink-0 text-gray-400 transition-transform duration-150',
                    open && 'rotate-90',
                  )}
                />
              ) : (
                <span aria-hidden="true" className="size-4 shrink-0" />
              )}
              <span className="min-w-0 flex-1 truncate">{name(c)}</span>
              <span className="text-sm font-normal text-ink-3 tabular-nums">{c.count}</span>
            </button>
            {open && c.children.length > 0 ? (
              <ul className="mt-0.5 flex flex-col gap-0.5">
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
                      <span className="min-w-0 flex-1 truncate">{name(sub)}</span>
                      <span className="text-sm font-normal text-ink-3 tabular-nums">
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
