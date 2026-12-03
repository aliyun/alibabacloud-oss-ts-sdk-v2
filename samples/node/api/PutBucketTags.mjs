// Demonstrates: Attach two tags to a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketTags({
      bucket: bucket(),
      tagging: {
        tagSet: {
          tags: [
            { key: 'environment', value: 'test' },
            { key: 'owner', value: 'sdk-sample' },
          ],
        },
      },
    }),
  )
  console.log('bucket tags set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
