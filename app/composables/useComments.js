export const useComments = () => {
  const fetchComments = async (photoId) => {
    let allComments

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
