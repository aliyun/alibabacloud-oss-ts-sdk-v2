// Demonstrates: Enable TLS version management and allow TLS 1.2 and 1.3 on a bucket.
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

try {
  const result = await createClient().send(
    new oss.PutBucketHttpsConfig({
      bucket: bucket(),
      httpsConfiguration: {
        tls: { enable: true, tlsVersions: ['TLSv1.2', 'TLSv1.3'] },
      },
    }),
  )
  console.log('HTTPS config set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
