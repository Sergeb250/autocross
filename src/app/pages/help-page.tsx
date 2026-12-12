import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { useT } from '@/lib/i18n'
import { usePageTitle } from '@/lib/use-page-title'
import { StaticPage, StaticSection, SupportCard } from './static/static-layout'

const GROUPS = [
  { key: 'buying', questions: ['contactSeller', 'payments', 'negotiable', 'history'] },
  { key: 'selling', questions: ['startSelling', 'review', 'photos'] },
  { key: 'parts', questions: ['fitment', 'stale'] },
  { key: 'account', questions: ['language', 'delete'] },
] as const

export default function HelpPage() {
  const t = useT()
  usePageTitle(t('pages.meta.help'))
  return (
    <StaticPage
      eyebrow={t('pages.help.eyebrow')}
      title={t('pages.help.title')}
      intro={t('pages.help.intro')}
      aside={<SupportCard />}
    >
      {GROUPS.map((group) => (
        <StaticSection key={group.key} id={group.key} title={t(`pages.help.groups.${group.key}`)}>
          <Accordion type="multiple" className="-mx-1">
            {group.questions.map((q) => (
              <AccordionItem key={q} value={q}>
                <AccordionTrigger className="px-1 text-left">
                  {t(`pages.help.q.${q}.q`)}
                </AccordionTrigger>
                <AccordionContent className="px-1 text-ink-2">
                  {t(`pages.help.q.${q}.a`)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </StaticSection>
      ))}
    </StaticPage>
  )
}
