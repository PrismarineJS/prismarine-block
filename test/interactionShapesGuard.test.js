/* eslint-env mocha */

const assert = require('assert')
const loader = require('..')
const createRegistry = require('prismarine-registry')

describe('interaction shapes with partial selection data', () => {
  it('falls back instead of throwing when stateMetadata has no stateProperties', () => {
    const registry = createRegistry('1.12.2')
    registry.blockSelectionShapes = {
      blocks: { stone: [0] },
      shapes: { 0: [[0, 0, 0, 1, 1, 1]] },
      stateMetadata: { stone: [0] }
    }
    const Block = loader(registry)
    const block = new Block(registry.blocksByName.stone.id, 0, 0)
    assert.doesNotThrow(() => block.interactionShapes)
    assert.deepStrictEqual(block.interactionShapes, [[0, 0, 0, 1, 1, 1]])
  })

  it('still uses the computed state when stateProperties are present', () => {
    const registry = createRegistry('1.12.2')
    registry.blockSelectionShapes = {
      blocks: { stone: [0, 1] },
      shapes: { 0: [[0, 0, 0, 1, 0.5, 1]], 1: [[0, 0.5, 0, 1, 1, 1]] },
      stateMetadata: { stone: [0, 0] },
      stateProperties: { stone: [{ context: 'a' }, { context: 'b' }] }
    }
    const Block = loader(registry)
    const block = new Block(registry.blocksByName.stone.id, 0, 0)
    assert.strictEqual(block.interactionShapes, block.shapes)
    block.computedStates.context = 'b'
    assert.deepStrictEqual(block.interactionShapes, [[0, 0.5, 0, 1, 1, 1]])
  })
})
