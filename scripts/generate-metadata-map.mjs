import { readdir, readFile } from 'node:fs/promises'
import { extname, join, relative, sep } from 'node:path'
import JSON5 from 'json5'

const metadataFields = new Set([
  'language',
  'title',
  'helpHeading',
  'mosaicHeading',
  'sharedMosaicHeading',
])

const defaults = {
  helpHeading: 'Help',
  mosaicHeading: 'Your Mosaic',
  sharedMosaicHeading: 'Shared Mosaic',
}

// Identifies literal values accepted by the deck format.
const isLiteral = (text) =>
  /^(?:true|false|null|[+-]?(?:Infinity|NaN|0[xX][\da-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?))$/.test(text)

// Normalizes bare deck values into JSON5-compatible values.
const normalizeBareValues = (text) => {
  const stack = [{ kind: 'root', expecting: 'value' }]
  let result = ''
  let index = 0
  while (index < text.length) {
    const context = stack[stack.length - 1]
    const char = text[index]
    if (/\s/.test(char)) {
      result += char
      index++
      continue
    }
    if (char === '/' && (text[index + 1] === '/' || text[index + 1] === '*')) {
      const end = text[index + 1] === '/' ? text.indexOf('\n', index + 2) : text.indexOf('*/', index + 2)
      const next = end === -1 ? text.length : end + (text[index + 1] === '*' ? 2 : 0)
      result += text.slice(index, next)
      index = next
      continue
    }
    if (char === '}' || char === ']') {
      result += char
      index++
      if (stack.length > 1) {
        stack.pop()
      }
      continue
    }
    if (char === ',') {
      result += char
      index++
      context.expecting = context.kind === 'object' ? 'key' : 'value'
      continue
    }
    if (context.expecting === 'colon' && char === ':') {
      result += char
      index++
      context.expecting = 'value'
      continue
    }
    if ((context.expecting === 'key' || context.expecting === 'value') && (char === '"' || char === "'")) {
      const start = index++
      while (index < text.length) {
        if (text[index] === '\\') {
          index += 2
        } else if (text[index++] === char) {
          break
        }
      }
      result += text.slice(start, index)
      context.expecting = context.expecting === 'key' ? 'colon' : 'after'
      continue
    }
    if (context.expecting === 'key') {
      const key = /^(?:\\u[\da-fA-F]{4}|[$_\p{ID_Start}])(?:\\u[\da-fA-F]{4}|[$\u200c\u200d\p{ID_Continue}-])*/u
        .exec(text.slice(index))?.[0]
      if (key) {
        result += key
        index += key.length
        let next = index
        while (next < text.length) {
          if (/\s/.test(text[next])) {
            next++
          } else if (text[next] === '/' && (text[next + 1] === '/' || text[next + 1] === '*')) {
            const end = text[next + 1] === '/' ? text.indexOf('\n', next + 2) : text.indexOf('*/', next + 2)
            next = end === -1 ? text.length : end + (text[next + 1] === '*' ? 2 : 0)
          } else {
            break
          }
        }
        if (text[next] === ',' || text[next] === '}') {
          result += ': true'
          context.expecting = 'after'
        } else {
          context.expecting = 'colon'
        }
        continue
      }
    }
    if (context.expecting === 'value') {
      if (char === '{' || char === '[') {
        result += char
        index++
        context.expecting = 'after'
        stack.push({ kind: char === '{' ? 'object' : 'array', expecting: char === '{' ? 'key' : 'value' })
        continue
      }
      const start = index
      while (index < text.length && !',{}[]'.includes(text[index])) {
        if (
          text[index] === '/' &&
          (text[index + 1] === '/' || text[index + 1] === '*') &&
          isLiteral(text.slice(start, index).trim())
        ) {
          break
        }
        index++
      }
      const value = text.slice(start, index).trim()
      result += isLiteral(value) ? value : JSON.stringify(value)
      context.expecting = 'after'
      continue
    }
    result += char
    index++
  }
  return result
}

// Finds all supported data files below a directory.
const walk = async (directory) => {
  const entries = await readdir(directory, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      files.push(...await walk(path))
    } else if (entry.isFile() && extname(entry.name).toLowerCase() === '.k' && !entry.name.startsWith('.')) {
      files.push(path)
    }
  }
  return files
}

// Locates the end of the leading deck configuration object.
const findObjectEnd = (text) => {
  let quote = ''
  let escaped = false
  let depth = 0
  for (let index = 0; index < text.length; index++) {
    const character = text[index]
    if (quote) {
      if (escaped) {
        escaped = false
      } else if (character === '\\') {
        escaped = true
      } else if (character === quote) {
        quote = ''
      }
      continue
    }
    if (character === '"' || character === "'" || character === '`') {
      quote = character
    } else if (character === '/' && text[index + 1] === '/') {
      const newline = text.indexOf('\n', index + 2)
      index = newline === -1 ? text.length : newline
    } else if (character === '/' && text[index + 1] === '*') {
      const end = text.indexOf('*/', index + 2)
      index = end === -1 ? text.length : end + 1
    } else if (character === '{') {
      depth++
    } else if (character === '}' && --depth === 0) {
      return index + 1
    }
  }
  return -1
}

// Extracts metadata fields from a K-format data file.
const parseMetadata = (text) => {
  const trimmed = text.trimStart()
  let value
  if (trimmed.startsWith('[')) {
    const parsed = JSON5.parse(normalizeBareValues(trimmed))
    value = Array.isArray(parsed) && typeof parsed[0] === 'object' && parsed[0] !== null ? parsed[0] : {}
  } else if (trimmed.startsWith('{')) {
    const end = findObjectEnd(trimmed)
    value = end > 0 ? JSON5.parse(normalizeBareValues(trimmed.slice(0, end))) : {}
  } else {
    return {}
  }
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {}
  }
  return Object.fromEntries(
    Object.entries(value)
      .filter(([key, field]) => metadataFields.has(key) && typeof field === 'string')
      .map(([key, field]) => [key, field]),
  )
}

// Reads metadata for all supported files below a data directory.
const readMetadata = async (root) => {
  const result = {}
  for (const path of await walk(root)) {
    const key = relative(root, path).split(sep).join('/')
    result[key] = parseMetadata(await readFile(path, 'utf8'))
  }
  return result
}

// Generates the combined public and private metadata map.
export const generateMetadataMap = async (publicRoot, privateRoot) => {
  const publicFiles = await readMetadata(publicRoot)
  const privateFiles = await readMetadata(privateRoot)
  const files = {}
  for (const key of new Set([...Object.keys(publicFiles), ...Object.keys(privateFiles)])) {
    files[key] = { ...publicFiles[key], ...privateFiles[key] }
  }
  return { version: 1, defaults, files }
}

