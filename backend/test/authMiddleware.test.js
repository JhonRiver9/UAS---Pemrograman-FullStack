const test = require('node:test')
const assert = require('node:assert/strict')
const jwt = require('jsonwebtoken')

process.env.JWT_SECRET = 'test-secret'
const { verifyToken, onlyPemilik, onlyPenyewa } = require('../src/middleware/authMiddleware')

function response() {
  return {}
}

test('verifyToken menolak request tanpa Bearer token', () => {
  const req = { headers: {} }
  let received
  verifyToken(req, response(), (error) => { received = error })
  assert.equal(received.statusCode, 401)
})

test('verifyToken menerima token valid', () => {
  const token = jwt.sign({ id: 1, role: 'pemilik' }, process.env.JWT_SECRET)
  const req = { headers: { authorization: `Bearer ${token}` } }
  let called = false
  verifyToken(req, response(), (error) => {
    assert.equal(error, undefined)
    called = true
  })
  assert.equal(called, true)
  assert.equal(req.user.role, 'pemilik')
})

test('middleware role membedakan pemilik dan penyewa', () => {
  let ownerError
  onlyPemilik({ user: { role: 'penyewa' } }, response(), (error) => { ownerError = error })
  assert.equal(ownerError.statusCode, 403)

  let tenantCalled = false
  onlyPenyewa({ user: { role: 'penyewa' } }, response(), () => { tenantCalled = true })
  assert.equal(tenantCalled, true)
})
