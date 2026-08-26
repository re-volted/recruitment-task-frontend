import { sleep } from '~/utils/misc'

const DEFAULT_DELAY_MS = 1000 // if it was a regular constant, should be placed in `constants` directory, but in this dummy case can be kept here

export const useComments = () => {

  const fetchComments = async (photoId, options = {}) => {
    const {
      delayMs = DEFAULT_DELAY_MS,
    } = options

    let allComments

    await sleep(delayMs)

    try {
      allComments = await $fetch("/api/comments.json")
    } catch (err) {
      throw new Error("Connection error during comments loading.", {
        cause: err,
      })
    }

    if (!Array.isArray(allComments)) {
      throw new Error("Incorrect comments format.")
    }

    return allComments.filter(
      (comment) => String(comment.photoId) === String(photoId),
    )
  }

  return {
    fetchComments,
  }
}
