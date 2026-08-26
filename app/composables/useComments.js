import { sleep } from '~/utils/misc'
import { CommentsApiError } from '~/types/comments'

const DEFAULT_DELAY_MS = 1000 // if it was a regular constant, should be placed in `constants` directory, but in this dummy case can be kept here

export const useComments = () => {

  const fetchComments = async (photoId, options = {}) => {
    const {
      delayMs = DEFAULT_DELAY_MS,
      forceError = false,
      fetchFn = $fetch,
    } = options

    await sleep(delayMs)

    if (forceError) {
      throw new CommentsApiError('Nie udało się pobrać komentarzy. Spróbuj ponownie.')
    }

    let allComments

    try {
      allComments = await fetchFn("/api/comments.json")
    } catch (err) {
      console.error(`Connection error during comments loading: ${err}`) // could be a custom logger instead

      throw new CommentsApiError("Błąd połączenia podczas pobierania komentarzy.")
    }

    if (!Array.isArray(allComments)) {
      console.error(`Incorrect comments data format: ${allComments}`) // could be a custom logger instead

      throw new CommentsApiError("Nieprawidłowy format komentarzy.")
    }

    return allComments.filter(
      (comment) => String(comment.photoId) === String(photoId),
    )
  }

  return {
    fetchComments,
  }
}
