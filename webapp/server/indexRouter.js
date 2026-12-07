const router = require('express').Router()
const passport = require('passport')
const userRoutes = require('./edge-api/routes/user')
const projectRoutes = require('./edge-api/routes/project')
const authUserRoutes = require('./edge-api/routes/auth-user')
const authUserProjectRoutes = require('./edge-api/routes/auth-user-project')
const authUserBulkSubmissionRoutes = require('./edge-api/routes/auth-user-bulkSubmission')
const authUserUploadRoutes = require('./edge-api/routes/auth-user-upload')
const authUserDataRoutes = require('./edge-api/routes/auth-user-data')
const adminUserRoutes = require('./edge-api/routes/admin-user')
const adminProjectRoutes = require('./edge-api/routes/admin-project')
const adminBulkSubmissionRoutes = require('./edge-api/routes/admin-bulkSubmission')
const adminUploadRoutes = require('./edge-api/routes/admin-upload')
const { verifyProxyHeader } = require('./middleware/proxyAuth')

/* GET home page. */
router.get('/', (req, res) => {
  res.send('The API server is on!')
})

router.use('/user', userRoutes)
router.use('/public/projects', projectRoutes)
router.use(
  '/auth-user',
  verifyProxyHeader,
  passport.authenticate('user', { session: false }),
  authUserRoutes,
)
router.use(
  '/auth-user',
  verifyProxyHeader,
  passport.authenticate('user', { session: false }),
  authUserProjectRoutes,
)
router.use(
  '/auth-user',
  verifyProxyHeader,
  passport.authenticate('user', { session: false }),
  authUserBulkSubmissionRoutes,
)
router.use(
  '/auth-user',
  verifyProxyHeader,
  passport.authenticate('user', { session: false }),
  authUserUploadRoutes,
)
router.use(
  '/auth-user',
  verifyProxyHeader,
  passport.authenticate('user', { session: false }),
  authUserDataRoutes,
)
router.use(
  '/admin',
  verifyProxyHeader,
  passport.authenticate('admin', { session: false }),
  adminUserRoutes,
)
router.use(
  '/admin',
  verifyProxyHeader,
  passport.authenticate('admin', { session: false }),
  adminProjectRoutes,
)
router.use(
  '/admin',
  verifyProxyHeader,
  passport.authenticate('admin', { session: false }),
  adminBulkSubmissionRoutes,
)
router.use(
  '/admin',
  verifyProxyHeader,
  passport.authenticate('admin', { session: false }),
  adminUploadRoutes,
)

module.exports = router
