import { describe, it, expect, vi } from 'vitest'
import { useComments } from '~/composables/useComments'
import { CommentsApiError } from '~/types/comments'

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

  it('supports photoId as string or number', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const { fetchComments } = useComments()

    const result = await fetchComments(2, { delayMs: 0, fetchFn })

    expect(result).toEqual([allComments[2]])
  })

  it('returns empty array for incorrect (non-existing) photoId', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const { fetchComments } = useComments()

    const result = await fetchComments('999', { delayMs: 0, fetchFn })

    expect(result).toEqual([])
  })

  it('throws CommentsApiError with forceError=true, without using fetchFn', async () => {
    const fetchFn = vi.fn()
    const { fetchComments } = useComments()

    await expect(fetchComments('1', { delayMs: 0, forceError: true, fetchFn })).rejects.toThrow(
      CommentsApiError
    )
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('throws CommentsApiError on network/fetchFn issue', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('Network down'))
    const { fetchComments } = useComments()

    await expect(fetchComments('1', { delayMs: 0, fetchFn })).rejects.toThrow(CommentsApiError)
  })

  it('throws CommentsApiError, if result is not an array', async () => {
    const fetchFn = vi.fn().mockResolvedValue('String instead of Array')
    const { fetchComments } = useComments()

    await expect(fetchComments('1', { delayMs: 0, fetchFn })).rejects.toThrow(CommentsApiError)
  })

  it('performs a defined delay, so that loading state is possible to be spotted', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const { fetchComments } = useComments()
    const start = Date.now()

    await fetchComments('1', { delayMs: 50, fetchFn })

    expect(Date.now() - start).toBeGreaterThanOrEqual(45)
  })
})
