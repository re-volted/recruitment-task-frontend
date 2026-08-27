import { describe, it, expect, vi } from 'vitest'
import { ref, computed, nextTick, toValue } from 'vue'
import { createUseComments } from '~/composables/useComments'
import { CommentsApiError } from '~/types/comments'
import { filterByPhotoId } from '~/utils/filter'

const allComments = [
  { id: '1', photoId: '1', author: 'Alicja', avatar: '', content: 'Piękne zdjęcie!', createdAt: '2026-01-01T00:00:00Z' },
  { id: '2', photoId: '1', author: 'Aleksandra', avatar: '', content: 'Świetny kadr.', createdAt: '2026-01-02T00:00:00Z' },
  { id: '3', photoId: '2', author: 'Alojzy', avatar: '', content: 'Super klimatyczna fotografia.', createdAt: '2026-01-03T00:00:00Z' }
]

const createFakeUseFetch = () => {
  return vi.fn((url, options) => {
    const data = ref(options.default ? options.default() : undefined)
    const status = ref('idle')
    const error = ref(undefined)

    async function execute() {
      status.value = 'pending'
      error.value = undefined
      try {
        data.value = await options.$fetch(url)
        status.value = 'success'
      } catch (err) {
        error.value = err
        status.value = 'error'
      }
    }

    execute()

    return { data, status, error, refresh: execute }
  })
}

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0))

describe('useComments', () => {
  it('returns only comments for provided photoId', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const useComments = createUseComments(createFakeUseFetch())

    const { comments } = await useComments('1', { delayMs: 0, fetchFn })
    await flushPromises()

    expect(comments.value).toHaveLength(2)
    expect(comments.value.every((c) => c.photoId === '1')).toBe(true)
  })

  it('supports photoId as string or number', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const useComments = createUseComments(createFakeUseFetch())

    const { comments } = await useComments(() => 2, { delayMs: 0, fetchFn })
    await flushPromises()

    expect([...comments.value]).toEqual([allComments[2]])
  })

  it('returns empty array for incorrect (non-existing) photoId', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const useComments = createUseComments(createFakeUseFetch())

    const { comments } = await useComments('999', { delayMs: 0, fetchFn })
    await flushPromises()

    expect(comments.value).toEqual([])
  })

  it('throws proper CommentsApiError with forceError=true, comments empty array by default', async () => {
    const useComments = createUseComments(createFakeUseFetch())
    const { comments, error, pending } = useComments('1', { delayMs: 0, forceError: true, fetchFn: vi.fn() })
    await flushPromises()

    expect(pending.value).toBe(false)
    expect(error.value).toBeInstanceOf(CommentsApiError)
    expect(error.value.message).toMatch(/Nie udało się pobrać komentarzy/)
    expect(comments.value).toEqual([])
  })

  it('has fetch called only once even on page change, filter works properly', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const fakeUseFetch = createFakeUseFetch()
    const useComments = createUseComments(fakeUseFetch)
    const photoId = ref('1')

    const { comments } = useComments(photoId, { delayMs: 0, fetchFn })
    await flushPromises()

    expect(comments.value).toEqual(filterByPhotoId(allComments, '1'))
    expect(fetchFn).toHaveBeenCalledTimes(1)
    expect(fakeUseFetch).toHaveBeenCalledTimes(1)

    photoId.value = '2'
    await nextTick()

    expect(comments.value).toEqual(filterByPhotoId(allComments, '2'))
    // still called only once
    expect(fetchFn).toHaveBeenCalledTimes(1)
    expect(fakeUseFetch).toHaveBeenCalledTimes(1)
  })

  it('has pending state true before fetch is finished and false after', async () => {
    const fetchFn = vi.fn().mockResolvedValue(allComments)
    const useComments = createUseComments(createFakeUseFetch())

    const { pending } = useComments('1', { delayMs: 0, fetchFn })

    expect(pending.value).toBe(true)
    await flushPromises()
    expect(pending.value).toBe(false)
  })

  it('uses useFetch with endpoint /api/comments.json, unchanged cache key and server: false', () => {
    const fakeUseFetch = createFakeUseFetch()
    const useComments = createUseComments(fakeUseFetch)

    useComments('1', { delayMs: 0, fetchFn: vi.fn().mockResolvedValue(allComments) })

    expect(fakeUseFetch).toHaveBeenCalledWith(
      '/api/comments.json',
      expect.objectContaining({ key: 'comments', server: false })
    )
    const [, options] = fakeUseFetch.mock.calls[0]
    expect(typeof options.$fetch).toBe('function')
  })
})
