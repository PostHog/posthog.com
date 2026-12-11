const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('fs')
const path = require('path')

const DOC = fs.readFileSync(
    path.join(__dirname, '..', 'contents', 'docs', 'data-pipelines', 'sources', 'bloomerang.md'),
    'utf8'
)

test('Bloomerang doc title names Bloomerang', () => {
    assert.match(DOC, /^title: Linking Bloomerang as a source$/m)
})

test('Bloomerang doc intro names the Bloomerang connector', () => {
    assert.match(DOC, /^The Bloomerang connector syncs /m)
})

test('Bloomerang doc sync modes section names Bloomerang tables', () => {
    assert.match(DOC, /^Some Bloomerang tables sync incrementally/m)
})

test('Bloomerang doc has no "None" placeholder for the source name', () => {
    assert.doesNotMatch(DOC, /\bNone\b/)
})
