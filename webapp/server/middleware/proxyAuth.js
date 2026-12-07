// server/middleware/proxyAuth.js
const crypto = require('crypto')
const config = require('../config')

const PROXY_SSO_ENABLED = config.AUTH.PROXY_SSO
const PROXY_SECRET = config.AUTH.PROXY_SHARED_SECRET
// The names of the custom header that the proxy will send
// X-CORe-Identity: base64url-encoded JSON
// {
//   "email": "jane.doe@example.org",
//   "username": "jane.doe",
//   "user_id": 1234,
//   "name": "Jane Doe",
//   "first_name": "Jane",
//   "last_name": "Doe",
//   "iat": 1796248800,
//   "exp": 1796249100
// }
const AUTH_IDENTITY = 'X-CORe-Identity'
// X-CORe-Auth: HMAC-SHA256 of that exact header value, using a shared secret
const AUTH_HEADER_NAME = 'X-CORe-Auth'

const verifyProxyHeader = (req, res, next) => {
  // If PROXY_SSO is not enabled, return the request
  if (!PROXY_SSO_ENABLED) {
    return next()
  }

  req.proxyUser = {
    email: null,
    firstName: null,
    lastName: null,
  } // Initialize proxyUser to null

  const encodedPayload = req.headers[AUTH_IDENTITY]
  const signature = req.headers[AUTH_HEADER_NAME]

  try {
    // Check if the required headers are present
    if (!encodedPayload || !signature) {
      return res.status(400).json({ error: 'Malformed proxy header' })
    }

    // Verify HMAC signature using timing-safe comparison
    const expectedSig = crypto
      .createHmac('sha256', PROXY_SECRET)
      .update(encodedPayload)
      .digest('hex')

    const isValid = crypto.timingSafeEqual(
      Buffer.from(signature, 'utf8'),
      Buffer.from(expectedSig, 'utf8'),
    )

    if (!isValid) {
      return res.status(403).json({ error: 'Invalid proxy header signature' })
    }

    // Decode Base64 and parse JSON payload from the identity header
    const identityJson = Buffer.from(encodedPayload, 'base64url').toString(
      'utf8',
    )
    const identityData = JSON.parse(identityJson)
    // console.log('identityData:', identityData)
    // check for required fields in the identity data
    if (!identityData.email || !identityData.exp) {
      return res.status(400).json({ error: 'Invalid proxy identity data' })
    }
    // Check expiration
    const now = Math.floor(Date.now() / 1000)
    if (identityData.exp < now) {
      return res.status(401).json({ error: 'Proxy identity data expired' })
    }

    // Attach the identity data to the request object for downstream use
    req.proxyUser = {
      ...identityData,
      firstName: identityData.first_name,
      lastName: identityData.last_name,
    }

    return next()
  } catch (err) {
    return res.status(400).json({ error: 'Failed to parse proxy header data' })
  }
}

module.exports = { verifyProxyHeader }
