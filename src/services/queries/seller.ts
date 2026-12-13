import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type {
  BusinessMemberRole,
  EnquiryStatus,
  ID,
  ListingDraft,
  ListingRef,
  ListingType,
  MediaKind,
} from '@/types'
import * as business from '../business'
import * as dashboard from '../dashboard'
import * as enquiries from '../enquiries'
import * as listings from '../listings'
import type { CarFieldsInput, CarPatchInput, PartFieldsInput, PartPatchInput } from '../schemas'
import * as uploads from '../uploads'
import { useServiceMutation, useSessionScope } from './core'

/**
 * Seller hooks: inventory, sell-wizard drafts and saves, status actions, dashboard, enquiries,
 * promotions, business profile, team and verification. Render photos with useMediaSrc()
 * (queries/media.ts). Mutations invalidate every query, except the autosave and the upload,
 * which change nothing other screens show (see each hook).
 */

// ---- inventory -------------------------------------------------------------------------------

/** The seller's listings of one type, any status (dashboard inventory). */
export function useMyListings<T extends ListingType>(input: listings.MyListingsInput<T>) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'listings', scope, input],
    queryFn: () => listings.myListings(input).then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

/** One of the seller's listings with private fields (edit mode). */
export function useMyListing<T extends ListingType>(ref: { listingType: T; listingId: ID } | null) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'listing', scope, ref],
    queryFn: () => listings.getMyListing(ref!).then((r) => r.data),
    enabled: scope[1] !== null && ref !== null,
  })
}

// ---- drafts ----------------------------------------------------------------------------------

export function useDrafts(listingType?: ListingType) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'drafts', scope, listingType ?? null],
    queryFn: () => listings.listDrafts(listingType ? { listingType } : {}).then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useDraft(id: ID | null | undefined) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['me', 'draft', scope, id],
    queryFn: () => listings.getDraft(id!).then((r) => r.data),
    enabled: scope[1] !== null && Boolean(id),
  })
}

/**
 * Autosave. Does NOT invalidate every query (an autosave every few seconds would refetch the
 * whole screen and could reset the form): it writes the saved draft into its cache entry and
 * refreshes the drafts lists only. Use `data.updatedAt` for "Draft saved 12:04".
 */
export function useSaveDraft() {
  const client = useQueryClient()
  const scope = useSessionScope()
  return useMutation({
    mutationFn: (input: listings.SaveDraftInput) => listings.saveDraft(input).then((r) => r.data),
    onSuccess: async (draft: ListingDraft) => {
      client.setQueryData(['me', 'draft', scope, draft.id], draft)
      await client.invalidateQueries({ queryKey: ['me', 'drafts'] })
    },
  })
}

export function useDeleteDraft() {
  return useServiceMutation((id: ID) => listings.deleteDraft(id).then((r) => r.data))
}

// ---- create and edit -------------------------------------------------------------------------

export function useCreateCar() {
  return useServiceMutation(({ input, draftId }: { input: CarFieldsInput; draftId?: ID }) =>
    listings.createCar(input, draftId ? { draftId } : {}).then((r) => r.data),
  )
}

export function useUpdateCar() {
  return useServiceMutation(
    ({ id, patch, draftId }: { id: ID; patch: CarPatchInput; draftId?: ID }) =>
      listings.updateCar(id, patch, draftId ? { draftId } : {}).then((r) => r.data),
  )
}

export function useCreatePart() {
  return useServiceMutation(({ input, draftId }: { input: PartFieldsInput; draftId?: ID }) =>
    listings.createPart(input, draftId ? { draftId } : {}).then((r) => r.data),
  )
}

export function useUpdatePart() {
  return useServiceMutation(
    ({ id, patch, draftId }: { id: ID; patch: PartPatchInput; draftId?: ID }) =>
      listings.updatePart(id, patch, draftId ? { draftId } : {}).then((r) => r.data),
  )
}

// ---- status ----------------------------------------------------------------------------------

/** Submit for review; the result's status is 'published' when auto-approved. */
export function useSubmitListing() {
  return useServiceMutation((ref: ListingRef) => listings.submit(ref).then((r) => r.data))
}

/** Pause, resume ('published'), mark sold, archive, out of stock (parts). */
export function useChangeListingStatus() {
  return useServiceMutation(({ to, ...ref }: ListingRef & { to: listings.SellerStatusTarget }) =>
    listings.changeStatus(ref, to).then((r) => r.data),
  )
}

export function useRenewListing() {
  return useServiceMutation((ref: ListingRef) => listings.renew(ref).then((r) => r.data))
}

/** Quantity stepper and stock switch: mutate({ partId, quantity?, inStock? }). */
export function useUpdateStock() {
  return useServiceMutation(({ partId, ...input }: listings.StockUpdate & { partId: ID }) =>
    listings.updateStock(partId, input).then((r) => r.data),
  )
}

export function useBulkChangeStatus() {
  return useServiceMutation(
    ({ refs, to }: { refs: readonly ListingRef[]; to: listings.SellerStatusTarget }) =>
      listings.bulkChangeStatus(refs, to).then((r) => r.data),
  )
}

// ---- photos ----------------------------------------------------------------------------------

/**
 * Uploads one photo (resized WebP in IndexedDB) → Media with an "idb:" url. Stores nothing in the
 * database, so nothing is invalidated. Check files first with uploads.validatePhoto().
 */
export function useUploadPhoto() {
  return useMutation({
    mutationFn: ({
      file,
      kind,
      alt,
      sortOrder,
    }: {
      file: File
      kind?: MediaKind
      alt?: string
      sortOrder?: number
    }) =>
      uploads
        .uploadPhoto(file, kind, {
          ...(alt !== undefined ? { alt } : {}),
          ...(sortOrder !== undefined ? { sortOrder } : {}),
        })
        .then((r) => r.data),
  })
}

// ---- dashboard -------------------------------------------------------------------------------

/** Business switcher. */
export function useMyBusinesses() {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['dashboard', 'businesses', scope],
    queryFn: () => dashboard.myBusinesses().then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useSellerOverview(businessId?: ID | null) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['dashboard', 'overview', scope, businessId ?? null],
    queryFn: () => dashboard.overview(businessId ? { businessId } : {}).then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useSellerPerformance(businessId?: ID | null) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['dashboard', 'performance', scope, businessId ?? null],
    queryFn: () => dashboard.performance(businessId ? { businessId } : {}).then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useSellerEnquiries(filters: enquiries.SellerEnquiryFilters = {}) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['dashboard', 'enquiries', scope, filters],
    queryFn: () => enquiries.sellerEnquiries(filters).then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useUpdateEnquiryStatus() {
  return useServiceMutation(({ id, status }: { id: ID; status: EnquiryStatus }) =>
    enquiries.updateEnquiryStatus(id, status).then((r) => r.data),
  )
}

/** "Request featured placement": mutate({ listingType, listingId, days }). */
export function useRequestPromotion() {
  return useServiceMutation(({ days, ...ref }: ListingRef & { days: number }) =>
    dashboard.requestPromotion(ref, { days }).then((r) => r.data),
  )
}

// ---- business --------------------------------------------------------------------------------

export function useBusiness(id: ID | null | undefined) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['business', 'detail', id, scope],
    queryFn: () => business.getBusiness(id!).then((r) => r.data),
    enabled: Boolean(id),
  })
}

export function useUpdateBusiness() {
  return useServiceMutation(({ id, patch }: { id: ID; patch: business.BusinessPatch }) =>
    business.updateBusiness(id, patch).then((r) => r.data),
  )
}

export function useTeam(businessId: ID | null | undefined) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['business', 'team', businessId, scope],
    queryFn: () => business.listMembers(businessId!).then((r) => r.data),
    enabled: scope[1] !== null && Boolean(businessId),
  })
}

type TeamRole = Exclude<BusinessMemberRole, 'owner'>

export function useInviteMember() {
  return useServiceMutation(
    ({ businessId, phone, role }: { businessId: ID; phone: string; role: TeamRole }) =>
      business.inviteMember(businessId, { phone, role }).then((r) => r.data),
  )
}

export function useUpdateMemberRole() {
  return useServiceMutation(
    ({ businessId, userId, role }: { businessId: ID; userId: ID; role: TeamRole }) =>
      business.updateMemberRole(businessId, userId, role).then((r) => r.data),
  )
}

export function useRemoveMember() {
  return useServiceMutation(({ businessId, userId }: { businessId: ID; userId: ID }) =>
    business.removeMember(businessId, userId).then((r) => r.data),
  )
}

export function useMyVerification(businessId?: ID | null) {
  const scope = useSessionScope()
  return useQuery({
    queryKey: ['business', 'verification', scope, businessId ?? null],
    queryFn: () => business.myVerification(businessId ? { businessId } : {}).then((r) => r.data),
    enabled: scope[1] !== null,
  })
}

export function useSubmitVerification() {
  return useServiceMutation((input: Parameters<typeof business.submitVerification>[0]) =>
    business.submitVerification(input).then((r) => r.data),
  )
}
