/* eslint-env mocha */
const assert = require('assert')
const nbt = require('prismarine-nbt')

describe('1.21.5+ sign block entities', () => {
  for (const version of ['1.21.5', '26.1']) {
    describe(version, () => {
      const registry = require('prismarine-registry')(version)
      const Block = require('..')(registry)
      const ChatMessage = require('prismarine-chat')(version)

      it('initializes valid string list NBT on untouched side so blockEntity and serialization succeed', () => {
        const sign = Block.fromStateId(registry.blocksByName.oak_sign.defaultState)
        sign.setSignText(['Hello', 'World'])

        assert.deepStrictEqual(sign.getSignText(), ['Hello\nWorld', ''])
        assert.deepStrictEqual(sign.blockEntity.front_text.messages, ['Hello', 'World'])
        assert.deepStrictEqual(sign.blockEntity.back_text.messages, [''])

        const roundTripped = nbt.parseUncompressed(nbt.writeUncompressed(sign.entity))
        sign.entity = roundTripped
        assert.deepStrictEqual(sign.getSignText(), ['Hello\nWorld', ''])
      })

      it('reads server sign NBT when messages is a compound list or nested list', () => {
        const sign = Block.fromStateId(registry.blocksByName.oak_sign.defaultState)
        const serverEntity = nbt.comp({
          id: nbt.string('minecraft:sign'),
          isWaxed: nbt.byte(0),
          front_text: nbt.comp({
            has_glowing_text: nbt.byte(1),
            color: nbt.string('red'),
            messages: nbt.list(nbt.comp([
              {
                text: nbt.string('Hello'),
                color: nbt.string('red'),
                extra: nbt.list(nbt.comp([{ text: nbt.string(' World') }]))
              },
              { '': nbt.string('Plain line') },
              { translate: nbt.string('block.minecraft.oak_sign') },
              {}
            ]))
          }),
          back_text: nbt.comp({
            has_glowing_text: nbt.byte(0),
            color: nbt.string('black'),
            messages: nbt.list(nbt.string(['{"literal":"string"}', '', '', '']))
          })
        })

        sign.entity = nbt.parseUncompressed(nbt.writeUncompressed(serverEntity))
        assert.deepStrictEqual(sign.getSignText(), [
          'Hello World\nPlain line\nOak Sign\n',
          '{"literal":"string"}\n\n\n'
        ])

        sign.setSignText('Replaced front')
        assert.deepStrictEqual(sign.getSignText(), [
          'Replaced front',
          '{"literal":"string"}\n\n\n'
        ])
        assert.doesNotThrow(() => nbt.writeUncompressed(sign.entity))
      })

      it('normalizes ChatMessage and component object arrays into valid string list NBT', () => {
        const sign = Block.fromStateId(registry.blocksByName.oak_sign.defaultState)
        sign.setSignText([
          new ChatMessage({ text: 'Chat', extra: [{ text: 'Msg' }] }),
          { text: 'Json', extra: [{ text: 'Obj' }] },
          { toJSON: () => ({ text: 'CustomToJson' }) },
          'Plain'
        ])

        assert.deepStrictEqual(sign.getSignText(), ['ChatMsg\nJsonObj\nCustomToJson\nPlain', ''])
        assert.deepStrictEqual(sign.blockEntity.front_text.messages, [
          'ChatMsg',
          'JsonObj',
          'CustomToJson',
          'Plain'
        ])
        assert.doesNotThrow(() => nbt.writeUncompressed(sign.entity))
      })
    })
  }
})
