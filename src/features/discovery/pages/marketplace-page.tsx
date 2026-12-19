import {ArrowRight, BadgeCheck, Search, SlidersHorizontal} from 'lucide-react'
import {Link, useSearchParams} from 'react-router'
import {CarCard,PartCard} from '@/components/listing'
import {Button} from '@/components/ui/button'
import {Input} from '@/components/ui/input'
import {Skeleton} from '@/components/ui/skeleton'
import {Choice} from '@/components/data/portal'
import {MobileHeader} from '@/components/shell/mobile-header'
import {DistrictSelector} from '@/components/shell/district-selector'
import {useDistrictPreference} from '@/components/shell/district-store'
import {ErrorState} from '@/components/feedback/error-state'
import {ResultsPagination} from '@/features/parts/components/results-pagination'
import {useMarketplace} from '@/services/queries'
import {useT,useFormat} from '@/lib/i18n'
import {usePageTitle} from '@/lib/use-page-title'
import {cn} from '@/lib/utils'
import {serializeCarSearch,serializePartSearch} from '@/lib/search-params'

const kinds=['all','car','part'] as const
const sorts=['newest','price_asc','price_desc'] as const

export default function MarketplacePage(){
 const t=useT(),f=useFormat()
 usePageTitle(t('market.title'))
 const [params,setParams]=useSearchParams()
 const kind=kinds.find(k=>params.get('kind')===k)??'all'
 const order=sorts.find(k=>params.get('order')===k)??'newest'
 const {district,setDistrict}=useDistrictPreference()
 const q=params.get('q')?.slice(0,200).trim()||''
 const page=Number(params.get('page'))
 const filters={...(q?{q}:{}),...(district?{district:[district]}:{}),verifiedOnly:params.get('verified')==='1'}
 const feed=useMarketplace({...filters,kind,order,page:Number.isSafeInteger(page)&&page>0?page:1,pageSize:24})
 const {data}=feed
 const change=(key:string,value:string)=>{
 const next=new URLSearchParams(params)
 next.delete('page')
 if(value)next.set(key,value)
 else next.delete(key)
 setParams(next)
 }
 const reset=()=>{setParams({});setDistrict(null)}
 const more=kind==='part'?'/parts?'+serializePartSearch(filters):'/cars?'+serializeCarSearch(filters)
 return <main id="main" className="pb-16">
 <MobileHeader title={t('market.title')}/>
 <div className="container-app space-y-6 pt-2 md:pt-8">
 <div className="flex flex-wrap items-center justify-between gap-3">
 <div className="hidden md:block"><h1 className="text-h1">{t('market.title')}</h1><p className="mt-1 text-ink-2">{t('brand.tagline')}</p></div>
 <div className="flex w-full flex-wrap gap-2 md:w-auto">
 <Button variant="secondary" asChild size="sm" className="max-md:flex-1"><Link to="/cars">{t('nav.cars')}<ArrowRight/></Link></Button>
 <Button variant="secondary" asChild size="sm" className="max-md:flex-1"><Link to="/parts">{t('nav.parts')}<ArrowRight/></Link></Button></div></div>
 <div className="space-y-4 rounded-card border bg-surface p-3 shadow-card sm:p-5">
 <div className="flex flex-wrap items-center gap-2">
 <form className="flex w-full min-w-0 items-center gap-2 lg:flex-1" role="search" onSubmit={e=>{e.preventDefault();change('q',String(new FormData(e.currentTarget).get('q')).trim())}}>
 <Input type="search" key={q} name="q" defaultValue={q} maxLength={200} aria-label={t('market.search')} placeholder={t('market.search')} className="min-w-0 flex-1"/>
 <Button type="submit" aria-label={t('terms.search')} className="max-sm:size-11 max-sm:px-0"><Search/><span className="hidden sm:inline">{t('terms.search')}</span></Button>
 </form>
 <DistrictSelector className="max-w-full border-line"/>
 <Button variant="secondary" aria-pressed={filters.verifiedOnly} size="sm" onClick={()=>change('verified',filters.verifiedOnly?'':'1')} className="aria-pressed:border-gold aria-pressed:bg-gold-soft"><BadgeCheck className="text-gold-ink"/>{t('market.verified')}</Button>
 {kind!=='all'&&<Button size="sm" variant="secondary" asChild><Link to={more}><SlidersHorizontal/>{t('market.more')}</Link></Button>}
 </div>
 <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
 <div className="flex max-w-full gap-1 overflow-auto rounded-tile bg-surface-2 p-1">
 {kinds.map(k=><button key={k} type="button" onClick={()=>change('kind',k==='all'?'':k)} aria-pressed={kind===k} className={cn('flex min-h-10 shrink-0 items-center gap-1.5 rounded-btn px-2 text-small font-semibold transition-colors sm:px-4',kind===k?'bg-ink text-surface':'text-ink-2 hover:bg-gold-soft')}>
 {k==='all'?t('common.all'):k==='car'?t('market.vehicles'):t('market.spares')}
 <span className={cn('text-small tabular-nums',kind===k?'text-gold':'text-muted')}>{data?f.number(data.counts[k]):'…'}</span>
 </button>)}
 </div>
 <div className="flex max-w-full flex-wrap items-center gap-2">
 {(filters.verifiedOnly||district||q||kind!=='all')&&<Button variant="text" size="sm" onClick={reset}>{t('market.clear')}</Button>}
 <Choice label={t('market.order')} value={order} onChange={e=>change('order',e.target.value)} options={sorts.map(k=>[k,t(`market.${k}`)] as const)}/>
 </div>
 </div>
 </div>
 {feed.isError?<ErrorState onRetry={()=>feed.refetch()} retrying={feed.isFetching}/>:!data?<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{kinds.map(k=><Skeleton key={k} className="h-72 rounded-card"/>)}</div>:data.items.length===0?<section className="space-y-4 rounded-card border p-12 text-center"><h2 className="text-h3">{t('market.empty')}</h2><Button onClick={reset}>{t('market.clear')}</Button></section>:<>
 <p className="sr-only" aria-live="polite">{t('market.matches',{count:data.meta.total})}</p>
 <ul aria-busy={feed.isFetching} className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
 {data.items.map((item,i)=><li key={item.listingType+item.listing.id} className="flex min-w-0">
 {item.listingType==='car'?<CarCard priority={i<3} car={item.listing} variant="grid" className="w-full"/>:<PartCard priority={i<3} part={item.listing} variant="grid" className="w-full"/>}
 </li>)}
 </ul>
 <ResultsPagination {...data.meta} onPageChange={n=>{change('page',String(n));window.scrollTo({top:0})}}/>
 </>}
 </div>
 </main>
}
