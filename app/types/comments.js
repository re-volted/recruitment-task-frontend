// Custom error thrown by createSimulatedFetch for testing purposes
export class CommentsApiError extends Error {
  constructor(message, options) {
    super(message, options)
    this.name = 'CommentsApiError'
  }
}
