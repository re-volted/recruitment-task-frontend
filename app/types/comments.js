// Custom error thrown by fetchComments in order to catch it in CommentsSection and handle properly on UI
export class CommentsApiError extends Error {
  constructor(message, options) {
    super(message, options)
    this.name = 'CommentsApiError'
  }
}
