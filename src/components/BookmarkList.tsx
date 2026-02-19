'use client'

import { createClient } from '@/lib/supabaseClient'
import { useEffect, useRef, useState } from 'react'

// ─── Types ────────────────────────────────────────────────────────────────────

type Bookmark = {
    id: string
    title: string
    url: string
    user_id: string
    created_at: string
}

type RealtimeStatus = 'connecting' | 'connected' | 'error'

// ─── Component ────────────────────────────────────────────────────────────────

export default function BookmarkList({
    initialBookmarks,
    userId,
}: {
    initialBookmarks: Bookmark[]
    userId: string
}) {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks)
    const [realtimeStatus, setRealtimeStatus] = useState<RealtimeStatus>('connecting')

    /**
     * Use a ref so the Supabase client is created exactly once for the lifetime
     * of this component — even across React Strict Mode double-invocations.
     * useMemo() provides no such guarantee; useRef() does.
     */
    const supabase = useRef(createClient()).current

    // ── Helpers ────────────────────────────────────────────────────────────────

    /** Full re-sync from the database — used as a safety-net fallback. */
    const refetch = async () => {
        const { data, error } = await supabase
            .from('bookmarks')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false })
        if (!error && data) setBookmarks(data)
    }

    // ── Realtime subscription ──────────────────────────────────────────────────
    /**
     * WHY NO SERVER-SIDE FILTER?
     *
     * The `filter: 'user_id=eq.<id>'` option on postgres_changes is evaluated
     * server-side. For INSERT events, Supabase must re-check RLS after applying
     * the filter. When those checks are ambiguous (common with user-scoped RLS
     * policies), Supabase silently drops the event for the subscriber.
     * DELETE works because it operates on the OLD row via REPLICA IDENTITY FULL,
     * which bypasses the RLS re-check.
     *
     * Solution: subscribe to ALL changes for the table (no filter) and do the
     * user_id check client-side. This is the recommended production approach.
     */
    useEffect(() => {
        const channel = supabase
            // Unique channel name per user so each user's tabs share logic
            .channel(`realtime:bookmarks:${userId}`)

            // ── INSERT ──────────────────────────────────────────────────────────
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'bookmarks' },
                (payload) => {
                    const newBookmark = payload.new as Bookmark

                    // Client-side ownership filter
                    if (newBookmark.user_id !== userId) return

                    setBookmarks((current) => {
                        // Dedup: the tab that did the optimistic insert already has it
                        if (current.some((b) => b.id === newBookmark.id)) return current
                        return [newBookmark, ...current]
                    })
                }
            )

            // ── DELETE ──────────────────────────────────────────────────────────
            .on(
                'postgres_changes',
                { event: 'DELETE', schema: 'public', table: 'bookmarks' },
                (payload) => {
                    // payload.old.id is available when REPLICA IDENTITY FULL is set
                    const deletedId = (payload.old as Partial<Bookmark>)?.id
                    if (deletedId) {
                        setBookmarks((current) => current.filter((b) => b.id !== deletedId))
                    } else {
                        // Fallback if REPLICA IDENTITY FULL hasn't been enabled yet
                        refetch()
                    }
                }
            )

            // ── UPDATE ──────────────────────────────────────────────────────────
            .on(
                'postgres_changes',
                { event: 'UPDATE', schema: 'public', table: 'bookmarks' },
                (payload) => {
                    const updated = payload.new as Bookmark
                    if (updated.user_id !== userId) return
                    setBookmarks((current) =>
                        current.map((b) => (b.id === updated.id ? updated : b))
                    )
                }
            )

            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    setRealtimeStatus('connected')
                } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                    setRealtimeStatus('error')
                } else {
                    setRealtimeStatus('connecting')
                }
            })

        /**
         * Safety-net: when the user switches back to this tab, re-fetch from
         * the DB. This catches any events that arrived while the tab was hidden
         * and the WebSocket was throttled by the browser.
         */
        const onVisibilityChange = () => {
            if (document.visibilityState === 'visible') refetch()
        }
        document.addEventListener('visibilitychange', onVisibilityChange)

        return () => {
            document.removeEventListener('visibilitychange', onVisibilityChange)
            supabase.removeChannel(channel)
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []) // Empty deps: the effect must run exactly once on mount.

    // ── Delete handler ─────────────────────────────────────────────────────────

    const handleDelete = async (id: string) => {
        // Optimistic: remove immediately in this tab
        setBookmarks((current) => current.filter((b) => b.id !== id))

        const { error } = await supabase
            .from('bookmarks')
            .delete()
            .eq('id', id)
            .eq('user_id', userId) // extra RLS guard

        if (error) {
            console.error('Delete failed:', error.message)
            alert(`Failed to delete bookmark: ${error.message}`)
            // Rollback to server state
            refetch()
        }
        // On success the realtime DELETE event handles all other tabs
    }

    // ── Render ─────────────────────────────────────────────────────────────────

    const statusDot: Record<RealtimeStatus, string> = {
        connected: 'bg-green-500',
        error: 'bg-red-500',
        connecting: 'bg-yellow-400 animate-pulse',
    }

    const statusLabel: Record<RealtimeStatus, string> = {
        connected: 'Live — syncing across all tabs',
        error: 'Realtime error — enable Realtime on the bookmarks table in Supabase',
        connecting: 'Connecting to realtime...',
    }

    return (
        <div className="space-y-4">
            {/* Status indicator */}
            <div className="flex items-center gap-2 text-xs text-gray-400 mb-2">
                <span className={`inline-block w-2 h-2 rounded-full ${statusDot[realtimeStatus]}`} />
                {statusLabel[realtimeStatus]}
            </div>

            {bookmarks.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No bookmarks yet. Add one above!</p>
            ) : (
                bookmarks.map((bookmark) => (
                    <div
                        key={bookmark.id}
                        className="flex items-center justify-between bg-white p-4 shadow rounded-lg hover:shadow-md transition"
                    >
                        <div className="overflow-hidden">
                            <a
                                href={bookmark.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-lg font-medium text-indigo-600 hover:text-indigo-500 truncate block"
                            >
                                {bookmark.title}
                            </a>
                            <p className="text-sm text-gray-500 truncate">{bookmark.url}</p>
                        </div>
                        <button
                            onClick={() => handleDelete(bookmark.id)}
                            className="ml-4 flex-shrink-0 text-red-600 hover:text-red-800 text-sm font-medium px-3 py-1 rounded hover:bg-red-50 transition"
                        >
                            Delete
                        </button>
                    </div>
                ))
            )}
        </div>
    )
}
