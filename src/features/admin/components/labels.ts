import { useCallback, useMemo } from 'react'
import { useT, type TKey } from '@/lib/i18n'
import type { AdminAuditRow, AuditActor } from '@/services/admin/types'
import {
  SENSITIVE_SETTINGS,
  type AdminCapability,
  type AuditAction,
  type AuditTargetType,
} from '@/types'

/** "listing.changes_requested" → "listing_changes_requested" at the type level. */
type Underscored<S extends string> = S extends `${infer A}.${infer B}` ? `${A}_${Underscored<B>}` : S

function underscored<S extends string>(value: S): Underscored<S> {
  return value.replaceAll('.', '_') as Underscored<S>
}

export function actionKey(action: AuditAction) {
  return `admin.audit.action.${underscored(action)}` as const
}

export function targetTypeKey(type: AuditTargetType) {
  return `admin.audit.target.${type}` as const
}

export function capabilityKey(capability: AdminCapability) {
  return `enums.adminCapability.${underscored(capability)}` as const
}

export function capabilityHintKey(capability: AdminCapability) {
  return `enums.adminCapabilityHint.${underscored(capability)}` as const
}

const SETTING_TARGETS = new Set<string>(['settings', ...SENSITIVE_SETTINGS])

/** Readable labels for audit rows: action, actor and target (no raw codes on screen). */
export function useAuditLabels() {
  const t = useT()
  const actorName = useCallback(
    (actor: AuditActor) =>
      actor.kind === 'system'
        ? t('admin.common.system')
        : actor.name || t('admin.common.removedAccount'),
    [t],
  )
  const target = useCallback(
    (row: Pick<AdminAuditRow, 'targetType' | 'targetId' | 'targetLabel'>) => {
      if (row.targetType === 'settings') {
        const key = SETTING_TARGETS.has(row.targetId) ? row.targetId : 'settings'
        return t(`admin.audit.settingTarget.${key}` as TKey)
      }
      return row.targetLabel
    },
    [t],
  )
  return useMemo(
    () => ({
      action: (action: AuditAction) => t(actionKey(action)),
      targetType: (type: AuditTargetType) => t(targetTypeKey(type)),
      actorName,
      target,
    }),
    [t, actorName, target],
  )
}
