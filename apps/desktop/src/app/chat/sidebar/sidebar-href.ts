import { LOCAL_CONNECTION_ID } from '@hermes/shared'

import { NEW_CHAT_ROUTE, sessionRoute } from '@/app/routes'
import type { SessionInfo } from '@/hermes'
import { normalizedRouteOwner, type SessionRouteOwner } from '@/lib/route-owner'
import { newChatRoute } from '@/lib/browser-session-url'

/** A same-document hash href: the Webapp's HashRouter keeps the route in the fragment, so a
 *  link opened in a new tab starts at the same app pathname with no stale tab query. */
function hashHref(route: string): string {
  const pathname = typeof window === 'undefined' ? '/' : window.location.pathname || '/'

  return `${pathname}#${route}`
}

/** The owning route of a listed session row, for its href. */
export function sessionRowRouteOwner(
  row: Pick<SessionInfo, 'connection_id' | 'profile'>
): SessionRouteOwner | undefined {
  const connectionId = row.connection_id?.trim()
  const profile = row.profile?.trim() || 'default'

  return connectionId ? { connectionId, profile } : { profile }
}

/** The Webapp URL hash route (`#/<session-id>?profile=<profile>`) of a listed session row. */
export function sessionRowHref(row: Pick<SessionInfo, 'connection_id' | 'id' | 'profile'>): string {
  return hashHref(sessionRoute(row.id, sessionRowRouteOwner(row)))
}

/** The Webapp URL hash route of a fresh chat for `owner`: `#/?profile=<profile>` locally, or
 *  `#/?connection=<id>&profile=<profile>` for a remote machine. */
export function newChatHref(owner?: SessionRouteOwner | null): string {
  const target = normalizedRouteOwner(owner)

  if (!target) {
    return hashHref(NEW_CHAT_ROUTE)
  }

  if (target.connectionId === LOCAL_CONNECTION_ID) {
    return hashHref(`${NEW_CHAT_ROUTE}?${new URLSearchParams({ profile: target.profile }).toString()}`)
  }

  return hashHref(newChatRoute(target))
}
