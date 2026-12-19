import {z} from 'zod'
import {filterCars,filterParts,paginate,compareNewest} from '@/lib/listing-query'
import {toRwfMinor} from '@/lib/money'
import {call,parseInput,ok} from './api'
import {carSearchSchema} from './schemas'
import {getDb,queryContext} from './db'
import {toCarView,toPartView} from './views'
import type {ListingView} from './types'
import type {Actor} from './session'

const feedSchema=carSearchSchema.pick({q:true,verifiedOnly:true,district:true,page:true,pageSize:true}).extend({
 kind:z.enum(['all','car','part']).optional(),
 order:z.enum(['newest','price_asc','price_desc']).optional()
})
export type FeedParams=z.input<typeof feedSchema>

// The shared discovery feed always exposes the public projection, including to staff.
const publicActor:Actor={userId:null,user:null,role:'visitor',memberships:[],visitorId:''}

export function marketplace(params:FeedParams={}){
 return call('marketplace.search',async()=>{
 const {kind,order,page,pageSize,...filters}=parseInput(feedSchema,params)
 const db=await getDb(),ctx=queryContext(db)
 const cars=filterCars(db.cars,filters,ctx)
 const parts=filterParts(db.parts,filters,ctx)
 // Sort across both currencies and both catalogues before slicing any pages.
 const listings=[...kind==='part'?[]:cars,...kind==='car'?[]:parts]
 listings.sort((a,b)=>{
 if(order==='price_asc'||order==='price_desc'){
 const delta=toRwfMinor(a.price,ctx.fxRwfPerUsd)-toRwfMinor(b.price,ctx.fxRwfPerUsd)
 if(delta) return order==='price_asc'?delta:-delta
 }
 return compareNewest(a,b)
 })
 const result=paginate(listings,page,pageSize)
 const items=result.data.map((row):ListingView=>'variantId'in row
 ?{listingType:'car',listing:toCarView(row,db,publicActor,ctx.now)}
 :{listingType:'part',listing:toPartView(row,db,ctx.now)})
 return ok({items,meta:result.meta,counts:{all:cars.length+parts.length,car:cars.length,part:parts.length}})
 })
}
