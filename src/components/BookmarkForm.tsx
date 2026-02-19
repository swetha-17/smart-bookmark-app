
'use client'

import { createClient } from '@/lib/supabaseClient'
import { useMemo, useState } from 'react'

export default function BookmarkForm({ userId }: { userId: string }) {
    const supabase = useMemo(() => createClient(), [])
    const [title, setTitle] = useState('')
    const [url, setUrl] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!title || !url) return

        setLoading(true)
        const { error } = await supabase.from('bookmarks').insert({
            title,
            url,
            user_id: userId,
        })

        if (error) {
            console.error('Error adding bookmark:', error)
            alert('Error adding bookmark')
        } else {
            // Clear the form — the realtime channel in BookmarkList
            // will handle adding the new bookmark to the UI in all tabs.
            setTitle('')
            setUrl('')
        }
        setLoading(false)
    }

    return (
        <form onSubmit={handleSubmit} className="mb-8 space-y-4 bg-white p-6 shadow rounded-lg">
            <h3 className="text-lg font-medium leading-6 text-gray-900">Add New Bookmark</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-700">Title</label>
                    <input
                        type="text"
                        name="title"
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        placeholder="My Cool Site"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="url" className="block text-sm font-medium text-gray-700">URL</label>
                    <input
                        type="url"
                        name="url"
                        id="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500 sm:text-sm"
                        placeholder="https://example.com"
                        required
                    />
                </div>
            </div>
            <button
                type="submit"
                disabled={loading}
                className="inline-flex justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
            >
                {loading ? 'Adding...' : 'Add Bookmark'}
            </button>
        </form>
    )
}
