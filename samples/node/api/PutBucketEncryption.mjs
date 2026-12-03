// Demonstrates: Configure KMS server-side encryption for a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketEncryption({
      bucket: bucket(),
      serverSideEncryptionRule: {
        applyServerSideEncryptionByDefault: { sseAlgorithm: 'KMS', kmsDataEncryption: 'SM4' },
      },
    }),
  )
  console.log('bucket encryption set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
