/** Standard backend envelope. Services unwrap it; nothing above the service layer sees it. */
export interface ApiEnvelope<T> {
  data: T
  responseCode: number
  responseMessage: string
}
