import { sleep } from '~/utils/misc'
import { CommentsApiError } from '~/types/comments'

const DEFAULT_DELAY_MS = 1000 // if it was a regular constant, should be placed in `constants` directory, but in this dummy case can be kept here

export function createSimulatedFetch({
  delayMs = DEFAULT_DELAY_MS,
  forceError = false,
  fetchFn = $fetch
} = {}) {
  return async (url, fetchOptions) => {
    await sleep(delayMs)

    if (forceError) {
      throw new CommentsApiError('Nie udało się pobrać komentarzy. Spróbuj ponownie.')
    }

    try {
      return await fetchFn(url, fetchOptions)
    } catch (err) {
      console.error(`Connection error during comments loading: ${err}`) // could be a custom logger instead
    
      throw new CommentsApiError("Błąd połączenia podczas pobierania komentarzy.")
    }
  }
}