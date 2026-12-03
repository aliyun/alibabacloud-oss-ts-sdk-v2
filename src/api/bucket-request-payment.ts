import type {
  GetBucketRequestPaymentRequest,
  GetBucketRequestPaymentResult,
  PutBucketRequestPaymentRequest,
  PutBucketRequestPaymentResult,
} from '../models/bucket-request-payment.js'
import {
  deserializeGetBucketRequestPayment,
  deserializePutBucketRequestPayment,
  serializeGetBucketRequestPayment,
  serializePutBucketRequestPayment,
} from '../transform/bucket-request-payment.js'
import type { Command, OperationInput, OperationOutput } from '../types.js'

/** Enables pay-by-requester for a bucket. */
export class PutBucketRequestPayment
  implements Command<PutBucketRequestPaymentRequest, PutBucketRequestPaymentResult> {
  readonly opName = 'PutBucketRequestPayment'
  readonly input: PutBucketRequestPaymentRequest

  constructor(input: PutBucketRequestPaymentRequest) {
    this.input = input
  }

  serialize(input: PutBucketRequestPaymentRequest): Promise<OperationInput> {
    return Promise.resolve(serializePutBucketRequestPayment(input))
  }

  deserialize(output: OperationOutput): Promise<PutBucketRequestPaymentResult> {
    return deserializePutBucketRequestPayment(output)
  }
}

/** Reads the pay-by-requester configuration of a bucket. */
export class GetBucketRequestPayment
  implements Command<GetBucketRequestPaymentRequest, GetBucketRequestPaymentResult> {
  readonly opName = 'GetBucketRequestPayment'
  readonly input: GetBucketRequestPaymentRequest

  constructor(input: GetBucketRequestPaymentRequest) {
    this.input = input
  }

  serialize(input: GetBucketRequestPaymentRequest): Promise<OperationInput> {
    return Promise.resolve(serializeGetBucketRequestPayment(input))
  }

  deserialize(output: OperationOutput): Promise<GetBucketRequestPaymentResult> {
    return deserializeGetBucketRequestPayment(output)
  }
}
