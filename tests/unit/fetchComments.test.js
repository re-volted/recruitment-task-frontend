import { describe, it, expect, vi } from 'vitest'
import { useComments } from '~/composables/useComments'

const allComments = [
  { id: '1', photoId: '1', author: 'Alicja', avatar: '', content: 'Piękne zdjęcie!', createdAt: '2026-01-01T00:00:00Z' },
  { id: '2', photoId: '1', author: 'Aleksandra', avatar: '', content: 'Świetny kadr.', createdAt: '2026-01-02T00:00:00Z' },
  { id: '3', photoId: '2', author: 'Alojzy', avatar: '', content: 'Super klimatyczna fotografia.', createdAt: '2026-01-03T00:00:00Z' }
]

describe('fetchComments', () => {
  it('returns only comments for provided photoId', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const { fetchComments } = useComments()

    const result = await fetchComments('1', { delayMs: 0, fetchFn })

    expect(result).toHaveLength(2)
    expect(result.every((c) => c.photoId === '1')).toBe(true)
    expect(fetchFn).toHaveBeenCalledWith('/api/comments.json')
  })
})
