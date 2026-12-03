// Demonstrates: Allow cross-origin GET requests from one origin and expose a response header.
import * as process from 'node:process'
import * as oss from '@alicloud/oss-v2'
import { bucket, createClient, report } from '../SampleConfig.mjs'

const origin = process.argv[2] ?? 'https://www.example.com'

try {
  const result = await createClient().send(
    new oss.PutBucketCors({
      bucket: bucket(),
      corsConfiguration: {
        corsRules: [
          {
            allowedOrigins: [origin],
            allowedMethods: ['GET', 'HEAD'],
            allowedHeaders: ['Authorization'],
            exposeHeaders: ['x-oss-request-id'],
            maxAgeSeconds: 3600,
          },
        ],
        responseVary: true,
      },
    }),
  )
  console.log('CORS rule for ' + origin + ' set, requestId: ' + result.requestId)
} catch (error) {
  report(error)
}
