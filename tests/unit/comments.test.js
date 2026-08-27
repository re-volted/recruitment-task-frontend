import { describe, it, expect, vi } from 'vitest'
import { CommentsApiError } from '~/types/comments'
import { createSimulatedFetch } from '~/utils/fetch'
import { filterByPhotoId } from '~/utils/filter'

const allComments = [
  { id: '1', photoId: '1', author: 'Alicja', avatar: '', content: 'Piękne zdjęcie!', createdAt: '2026-01-01T00:00:00Z' },
  { id: '2', photoId: '1', author: 'Aleksandra', avatar: '', content: 'Świetny kadr.', createdAt: '2026-01-02T00:00:00Z' },
  { id: '3', photoId: '2', author: 'Alojzy', avatar: '', content: 'Super klimatyczna fotografia.', createdAt: '2026-01-03T00:00:00Z' }
]

describe('filterByPhotoId', () => {
  it('returns comments filtered by photoId, supports string and number', () => {
    expect(filterByPhotoId(allComments, '1')).toEqual([allComments[0], allComments[1]])
    expect(filterByPhotoId(allComments, 2)).toEqual([allComments[2]])
  })

  it('returns an empty array for non-existing photoId', () => {
    expect(filterByPhotoId(allComments, '999')).toEqual([])
  })
})

describe('createSimulatedFetch', () => {
  it('returns unchanged data, without any filtering applied', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const simulatedFetch = createSimulatedFetch({ delayMs: 0, fetchFn })

    const result = await simulatedFetch('/api/comments.json')

    expect(result).toEqual(allComments)
  })

  it('passes url and options properly to useFetch', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const simulatedFetch = createSimulatedFetch({ delayMs: 0, fetchFn })

    await simulatedFetch('/api/comments.json', { query: { foo: 'bar' } })

    expect(fetchFn).toHaveBeenCalledWith('/api/comments.json', { query: { foo: 'bar' } })
  })

  it('reacts to forceError option, without calling fetchFn', async () => {
    const fetchFn = vi.fn()
    const simulatedFetch = createSimulatedFetch({ delayMs: 0, forceError: true, fetchFn })

    await expect(simulatedFetch('/api/comments.json')).rejects.toThrow(CommentsApiError)
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('returns network error as CommentsApiError', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error('Network down'))
    const simulatedFetch = createSimulatedFetch({ delayMs: 0, fetchFn })

    await expect(simulatedFetch('/api/comments.json')).rejects.toThrow(CommentsApiError)
  })

  it('supports passed delay, so that loading state is possible to be spotted', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const simulatedFetch = createSimulatedFetch({ delayMs: 50, fetchFn })
    const start = Date.now()

    await simulatedFetch('/api/comments.json')

    expect(Date.now() - start).toBeGreaterThanOrEqual(45)
  })
})
