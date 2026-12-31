import fs from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const uiDir = path.join(repoRoot, 'src/components/UI')
const docsDir = path.join(repoRoot, 'src/components/UILibraryDocs/docs')

const hiddenProps = new Set(['ref', 'key', 'className', 'style', 'render'])
const maxTypeLength = 220
const maxTypeDefinitions = 10

const folders = fs
    .readdirSync(uiDir)
    .filter((name) => fs.existsSync(path.join(uiDir, name, 'index.tsx')))
    .sort()

const indexFile = (folder) => path.join(uiDir, folder, 'index.tsx')
const oneLine = (text) =>
    text
        .replace(/([^{;,(|&\s])[ \t]*\n\s*(?=[^}\s|&)])/g, '$1; ')
        .replace(/\s+/g, ' ')
        .replace(/\bReact\./g, '')
        .replace(/"/g, "'")
        .trim()
const isSimpleUnion = (type) => !/[(<{[]/.test(type)
function joinUnion(types) {
    const members = Array.from(new Set(types.flatMap((type) => (isSimpleUnion(type) ? type.split(' | ') : [type]))))
    const wrap = (member) =>
        members.length > 1 && member.includes('=>') && !member.startsWith('((') ? `(${member})` : member
    return members.map(wrap).join(' | ')
}
const clip = (text, max = maxTypeLength) => (text.length > max ? `${text.slice(0, max - 1)}…` : text)
const isComponentName = (name) => /^[A-Z]/.test(name)

function loadModule(file) {
    const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    })
    const module = { exports: {} }
    vm.runInNewContext(outputText, { module, exports: module.exports })
    return module.exports
}

function loadMeta(folder) {
    const file = path.join(uiDir, folder, 'meta.ts')
    return fs.existsSync(file) ? loadModule(file).meta : {}
}

function exportedNames(folder) {
    const source = fs.readFileSync(indexFile(folder), 'utf8')
    return Array.from(source.matchAll(/^export (?:const|function) (\w+)/gm), (match) => match[1])
}

const nameIndex = new Map()
for (const folder of folders) {
    for (const name of [folder, ...exportedNames(folder)]) {
        if (!nameIndex.has(name.toLowerCase())) {
            nameIndex.set(name.toLowerCase(), { folder, name })
        }
    }
}

function createReader(requestedFolders) {
    const configPath = path.join(repoRoot, 'tsconfig.json')
    const { options } = ts.parseJsonConfigFileContent(
        ts.readConfigFile(configPath, ts.sys.readFile).config,
        ts.sys,
        repoRoot
    )
    const program = ts.createProgram(requestedFolders.map(indexFile), { ...options, noEmit: true })
    const checker = program.getTypeChecker()
    const typeFormat = ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope

    const declarationOf = (symbol) => symbol.valueDeclaration ?? symbol.declarations?.[0]

    function originOf(symbol) {
        const file = declarationOf(symbol)?.getSourceFile().fileName ?? ''
        if (/\/src\/components\/(UI|Link)\//.test(file)) {
            return 'library'
        }
        return file.includes('@base-ui') ? 'baseUi' : 'html'
    }

    function withoutUndefined(type) {
        const members = type.isUnion() ? type.types : [type]
        return members.filter((member) => !(member.flags & ts.TypeFlags.Undefined))
    }

    function literalUnion(type) {
        const members = withoutUndefined(type)
        const isLiterals =
            members.length > 0 &&
            members.length <= 16 &&
            members.every((member) => member.flags & (ts.TypeFlags.StringLiteral | ts.TypeFlags.NumberLiteral))
        return isLiterals ? oneLine(members.map((member) => checker.typeToString(member)).join(' | ')) : null
    }

    function typeNodeOf(symbol) {
        const declaration = declarationOf(symbol)
        const hasTypeNode =
            declaration && (ts.isPropertySignature(declaration) || ts.isParameter(declaration)) && declaration.type
        return hasTypeNode ? declaration.type : null
    }

    function describeType(symbol, location, typeNodes) {
        const type = checker.getTypeOfSymbolAtLocation(symbol, location)
        const literals = literalUnion(type)
        if (literals) {
            return literals
        }
        const node = originOf(symbol) === 'library' && typeNodeOf(symbol)
        if (node && !ts.isIndexedAccessTypeNode(node)) {
            typeNodes.push(node)
            return oneLine(node.getText())
        }
        return oneLine(checker.typeToString(type, location, typeFormat)).replace(/ \| undefined$/, '')
    }

    function readProps(propsType, location, defaults, typeNodes) {
        const members = propsType.isUnion() ? propsType.types : [propsType]
        const props = new Map()
        for (const member of members) {
            for (const symbol of checker.getPropertiesOfType(checker.getApparentType(member))) {
                const name = symbol.getName()
                if (hiddenProps.has(name) || /^(aria|data)-/.test(name)) {
                    continue
                }
                const prop = props.get(name) ?? { name, types: new Set(), memberCount: 0, optional: false }
                prop.types.add(describeType(symbol, location, typeNodes))
                prop.memberCount += 1
                prop.optional = prop.optional || Boolean(symbol.flags & ts.SymbolFlags.Optional)
                prop.origin = prop.origin === 'library' ? 'library' : originOf(symbol)
                props.set(name, prop)
            }
        }
        return Array.from(props.values(), (prop) => {
            const types = Array.from(prop.types).filter((type) => type !== 'undefined')
            return {
                name: prop.name,
                type: clip(joinUnion(types) || 'undefined'),
                inEveryForm: prop.memberCount === members.length,
                required: !prop.optional && prop.memberCount === members.length,
                origin: prop.origin,
                default: defaults.get(prop.name),
            }
        }).filter((prop) => prop.type !== 'undefined')
    }

    function collectDefaults(folder) {
        const folderPath = path.join(uiDir, folder) + path.sep
        const seen = new Map()
        const visit = (node) => {
            if (ts.isBindingElement(node) && node.initializer && ts.isIdentifier(node.name)) {
                const name = (node.propertyName ?? node.name).getText()
                const values = seen.get(name) ?? new Set()
                values.add(oneLine(node.initializer.getText()))
                seen.set(name, values)
            }
            ts.forEachChild(node, visit)
        }
        program
            .getSourceFiles()
            .filter((sourceFile) => sourceFile.fileName.startsWith(folderPath))
            .forEach(visit)
        const defaults = new Map()
        for (const [name, values] of seen) {
            if (values.size === 1) {
                defaults.set(name, clip(Array.from(values)[0], 40))
            }
        }
        return defaults
    }

    function collectTypeDefinitions(typeNodes) {
        const definitions = new Map()
        const visit = (node, depth) => {
            if (ts.isTypeReferenceNode(node) || ts.isTypeQueryNode(node)) {
                const nameNode = ts.isTypeReferenceNode(node) ? node.typeName : node.exprName
                let symbol = checker.getSymbolAtLocation(nameNode)
                if (symbol && symbol.flags & ts.SymbolFlags.Alias) {
                    symbol = checker.getAliasedSymbol(symbol)
                }
                const declaration = symbol?.declarations?.[0]
                const isLibraryType =
                    declaration &&
                    (ts.isTypeAliasDeclaration(declaration) || ts.isInterfaceDeclaration(declaration)) &&
                    declaration.getSourceFile().fileName.includes('/src/components/')
                if (isLibraryType && !definitions.has(symbol.getName()) && definitions.size < maxTypeDefinitions) {
                    const parameters = declaration.typeParameters?.map((parameter) => parameter.name.getText())
                    const title = parameters ? `${symbol.getName()}<${parameters.join(', ')}>` : symbol.getName()
                    const body = ts.isTypeAliasDeclaration(declaration)
                        ? declaration.type
                        : { getText: () => `{ ${declaration.members.map((member) => member.getText()).join('; ')} }` }
                    const declaredType = checker.getDeclaredTypeOfSymbol(symbol)
                    const literals = literalUnion(declaredType)
                    const isDerived = /\b(keyof|typeof)\b|\['/.test(body.getText())
                    const resolved =
                        isDerived &&
                        oneLine(
                            checker.typeToString(declaredType, declaration, typeFormat | ts.TypeFormatFlags.InTypeAlias)
                        )
                    const text = literals ?? (resolved && resolved.length < 300 ? resolved : oneLine(body.getText()))
                    definitions.set(symbol.getName(), `${title} = ${clip(text, 420)}`)
                    if (!literals && depth < 3 && ts.isTypeAliasDeclaration(declaration)) {
                        visit(declaration.type, depth + 1)
                    }
                }
            }
            ts.forEachChild(node, (child) => visit(child, depth))
        }
        typeNodes.forEach((node) => visit(node, 0))
        return Array.from(definitions.values())
    }

    function readParts(type, location) {
        return checker
            .getPropertiesOfType(type)
            .filter((symbol) => isComponentName(symbol.getName()))
            .map((symbol) => {
                const partType = checker.getTypeOfSymbolAtLocation(symbol, location)
                const [signature] = partType.getCallSignatures()
                const propsType =
                    signature?.getParameters()[0] &&
                    checker.getTypeOfSymbolAtLocation(signature.getParameters()[0], location)
                const own = propsType
                    ? readProps(propsType, location, new Map(), [])
                          .filter((prop) => prop.origin === 'library' && prop.name !== 'children')
                          .map((prop) => prop.name + (prop.required ? '*' : ''))
                    : []
                return own.length > 0 ? `.${symbol.getName()}(${own.join(', ')})` : `.${symbol.getName()}`
            })
    }

    function readComponent(name, type, location, defaults) {
        const signatures = type.getCallSignatures()
        const typeNodes = []
        const propsBySignature = signatures
            .filter((signature) => signature.getParameters().length > 0)
            .map((signature) =>
                readProps(
                    checker.getTypeOfSymbolAtLocation(signature.getParameters()[0], location),
                    location,
                    defaults,
                    typeNodes
                )
            )
        const merged = new Map()
        for (const props of propsBySignature) {
            for (const prop of props) {
                const existing = merged.get(prop.name)
                if (!existing) {
                    merged.set(prop.name, { ...prop, signatureCount: 1 })
                    continue
                }
                existing.signatureCount += 1
                existing.required = existing.required && prop.required
                existing.inEveryForm = existing.inEveryForm && prop.inEveryForm
                existing.type = clip(joinUnion([existing.type, prop.type]))
            }
        }
        const props = Array.from(merged.values(), ({ signatureCount, ...prop }) => ({
            ...prop,
            inEveryForm: prop.inEveryForm && signatureCount === propsBySignature.length,
            required: prop.required && signatureCount === propsBySignature.length,
        }))
        return { name, props, parts: readParts(type, location), types: collectTypeDefinitions(typeNodes) }
    }

    function readFunction(name, type, location) {
        const typeNodes = []
        const signatures = type.getCallSignatures().map((signature) => {
            signature.getParameters().forEach((parameter) => {
                const node = typeNodeOf(parameter)
                if (node) {
                    typeNodes.push(node)
                }
            })
            return `${name}${clip(checker.signatureToString(signature, location, typeFormat), 300)}`
        })
        const members = checker
            .getPropertiesOfType(type)
            .map((symbol) => symbol.getName())
            .filter((member) => !['prototype', 'length', 'name'].includes(member))
        return { name, signatures, members, types: collectTypeDefinitions(typeNodes) }
    }

    function partType(folder, exportName, partPath) {
        const sourceFile = program.getSourceFile(indexFile(folder))
        const symbol = checker
            .getExportsOfModule(checker.getSymbolAtLocation(sourceFile))
            .find((candidate) => candidate.getName() === exportName)
        let type = symbol && checker.getTypeOfSymbolAtLocation(symbol, sourceFile)
        for (const part of partPath) {
            const property = type && checker.getPropertyOfType(type, part)
            type = property && checker.getTypeOfSymbolAtLocation(property, sourceFile)
        }
        const defaults = collectDefaults(folder)
        return type ? readComponent([exportName, ...partPath].join('.'), type, sourceFile, defaults) : null
    }

    function readFolder(folder) {
        const sourceFile = program.getSourceFile(indexFile(folder))
        const defaults = collectDefaults(folder)
        const internal = loadMeta(folder).internal ?? []
        const components = []
        const functions = []
        const namespaces = []
        for (const exported of checker.getExportsOfModule(checker.getSymbolAtLocation(sourceFile))) {
            const name = exported.getName()
            const symbol = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported
            if (!(symbol.flags & ts.SymbolFlags.Value) || internal.includes(name) || name === 'default') {
                continue
            }
            const type = checker.getTypeOfSymbolAtLocation(symbol, sourceFile)
            const isCallable = type.getCallSignatures().length > 0
            if (isComponentName(name) && isCallable) {
                components.push(readComponent(name, type, sourceFile, defaults))
            } else if (isComponentName(name)) {
                const parts = readParts(type, sourceFile)
                if (parts.length > 0) {
                    namespaces.push({ name, parts })
                }
            } else if (isCallable) {
                functions.push(readFunction(name, type, sourceFile))
            }
        }
        return { folder, components, functions, namespaces }
    }

    return { readFolder, partType }
}

function readCards(requestedFolders) {
    const reader = createReader(requestedFolders)
    return requestedFolders.map((folder) => reader.readFolder(folder))
}

function docsFor(folder) {
    for (const slug of fs.readdirSync(docsDir)) {
        const file = path.join(docsDir, slug, 'index.tsx')
        if (!fs.existsSync(file)) {
            continue
        }
        const source = fs.readFileSync(file, 'utf8')
        if (!source.includes(`importPath: 'components/UI/${folder}'`)) {
            continue
        }
        const files = new Map(
            Array.from(source.matchAll(/^import (\w+) from '\.\/(\w+)'/gm), (match) => [match[1], `${match[2]}.tsx`])
        )
        const examples = Array.from(
            source.matchAll(/id: '([^']+)',\s+title: (['"])(.*?)\2,[\s\S]*?Component: (\w+)/g),
            (match) => ({ id: match[1], title: match[3], file: path.join(docsDir, slug, files.get(match[4]) ?? '') })
        )
        return { slug, examples }
    }
    return { slug: null, examples: [] }
}

function formatProps(props, showAll) {
    const lines = []
    const detailed = props.filter((prop) => prop.origin === 'library' || (showAll && prop.origin === 'baseUi'))
    const width = Math.min(22, Math.max(0, ...detailed.map((prop) => prop.name.length + 1)))
    for (const prop of detailed) {
        const label = `${prop.name}${prop.required ? '*' : ''}`.padEnd(width)
        const fallback = prop.default === undefined ? '' : ` = ${prop.default}`
        const someForms = prop.inEveryForm ? '' : '  (not in every form, see notes)'
        lines.push(`  ${label}  ${prop.type}${fallback}${someForms}`)
    }
    const baseUi = props.filter((prop) => prop.origin === 'baseUi' && prop.name !== 'children')
    if (!showAll && baseUi.length > 0) {
        lines.push(`  Base UI: ${baseUi.map((prop) => prop.name + (prop.required ? '*' : '')).join(', ')}`)
    }
    if (props.some((prop) => prop.origin === 'html')) {
        lines.push('  + HTML attributes')
    }
    return lines
}

function formatComponent(component, showAll) {
    const lines = [`${component.name} props (* = required)`, ...formatProps(component.props, showAll)]
    if (component.parts.length > 0) {
        lines.push(`  parts: ${component.parts.join(' ')}`)
    }
    return lines
}

function formatCard(card, { showAll, focus }) {
    const meta = loadMeta(card.folder)
    const docs = docsFor(card.folder)
    const names = [...card.components, ...card.namespaces, ...card.functions].map((entry) => entry.name)
    const lines = [`# ${card.folder}${meta.summary ? ` - ${meta.summary}` : ''}`]
    lines.push(`import { ${names.join(', ')} } from 'components/UI/${card.folder}'`)
    if (meta.example) {
        lines.push('', meta.example.trim())
    }
    const focused = card.components.filter((component) => component.name === focus)
    const types = new Set()
    const blocks = new Map()
    for (const component of focused.length > 0 ? focused : card.components) {
        const [, ...body] = formatComponent(component, showAll)
        const key = body.join('\n')
        blocks.set(key, [...(blocks.get(key) ?? []), component.name])
        component.types.forEach((type) => types.add(type))
    }
    for (const [body, names] of blocks) {
        lines.push('', `${names.join(', ')} props (* = required)`, body)
    }
    for (const namespace of card.namespaces) {
        lines.push('', `${namespace.name} parts: ${namespace.parts.join(' ')}`)
    }
    for (const fn of card.functions) {
        lines.push('', ...fn.signatures)
        if (fn.members.length > 0) {
            lines.push(`  members: ${fn.members.map((member) => `.${member}`).join(' ')}`)
        }
        fn.types.forEach((type) => types.add(type))
    }
    if (types.size > 0) {
        lines.push('', 'types', ...Array.from(types, (type) => `  ${type}`))
    }
    if (meta.notes?.length) {
        lines.push('', 'notes', ...meta.notes.map((note) => `  - ${note}`))
    }
    if (meta.see?.length) {
        lines.push('', `see: ${meta.see.join('; ')}`)
    }
    if (docs.examples.length > 0) {
        const ids = docs.examples.map((example) => example.id).join(', ')
        lines.push('', `examples: ${ids}  (pnpm ui ${card.folder} --example <id>)`)
    }
    return lines.join('\n')
}

function editDistance(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, index) => index)
    for (let i = 1; i <= a.length; i++) {
        const next = [i]
        for (let j = 1; j <= b.length; j++) {
            next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
        }
        row = next
    }
    return row[b.length]
}

function nearest(query) {
    const text = query.toLowerCase()
    return Array.from(nameIndex.keys())
        .filter((key) => key.includes(text) || text.includes(key) || editDistance(key, text) <= 2)
        .map((key) => nameIndex.get(key).name)
        .slice(0, 6)
}

function printList() {
    const lines = folders.map((folder) => {
        const meta = loadMeta(folder)
        const others = exportedNames(folder).filter(
            (name) => isComponentName(name) && name !== folder && !meta.internal?.includes(name)
        )
        const extra = others.length > 0 ? ` (+ ${others.join(', ')})` : ''
        return `${folder}${extra} - ${meta.summary ?? ''}`
    })
    console.log(lines.join('\n'))
    console.log('\npnpm ui <Name> [<Name>…]   props, example, notes       pnpm ui <Name>.<Part>   props of one part')
    console.log(
        'pnpm ui find <text>        search names, props, notes   pnpm ui <Name> --all    with Base UI prop types'
    )
    console.log('pnpm ui <Name> --examples  docs example sources         pnpm ui guide           library conventions')
}

function printFind(query) {
    const text = query.toLowerCase()
    const cards = readCards(folders)
    const hits = []
    for (const card of cards) {
        const meta = loadMeta(card.folder)
        const reasons = []
        if (card.folder.toLowerCase().includes(text) || (meta.summary ?? '').toLowerCase().includes(text)) {
            reasons.push(meta.summary ?? 'name')
        }
        for (const component of card.components) {
            for (const prop of component.props) {
                if (prop.origin === 'library' && prop.name.toLowerCase().includes(text)) {
                    reasons.push(`${component.name} prop ${prop.name}: ${clip(prop.type, 80)}`)
                }
            }
        }
        for (const note of [...(meta.notes ?? []), ...(meta.see ?? [])]) {
            if (note.toLowerCase().includes(text)) {
                reasons.push(note)
            }
        }
        if (reasons.length > 0) {
            hits.push(`${card.folder}\n${reasons.map((reason) => `  ${reason}`).join('\n')}`)
        }
    }
    console.log(hits.length > 0 ? hits.join('\n') : `No match for "${query}".`)
}

function printExamples(folder, exampleId) {
    const { examples } = docsFor(folder)
    const selected = exampleId ? examples.filter((example) => example.id === exampleId) : examples
    if (selected.length === 0) {
        console.log(`No example "${exampleId}" for ${folder}. Examples: ${examples.map(({ id }) => id).join(', ')}`)
        return
    }
    for (const example of selected) {
        console.log(`// ${folder}: ${example.title} (${path.relative(repoRoot, example.file)})`)
        console.log(fs.readFileSync(example.file, 'utf8').trim(), '\n')
    }
}

function main() {
    const args = process.argv.slice(2)
    const flags = new Set(args.filter((arg) => arg.startsWith('--')))
    const exampleId = flags.has('--example') ? args[args.indexOf('--example') + 1] : undefined
    const words = args.filter((arg) => !arg.startsWith('--') && arg !== exampleId)
    const showAll = flags.has('--all')

    if (words[0] === 'find' && words.length > 1) {
        return printFind(words.slice(1).join(' '))
    }
    if (words[0] === 'guide') {
        return console.log(loadModule(path.join(uiDir, 'meta.ts')).guide.trim())
    }
    if (words.length === 0 && !showAll) {
        return printList()
    }

    const targets = []
    for (const word of words) {
        const [name, ...partPath] = word.split('.')
        const match = nameIndex.get(name.toLowerCase())
        if (!match) {
            const suggestions = nearest(name)
            console.log(
                `No component "${name}".${suggestions.length ? ` Did you mean: ${suggestions.join(', ')}?` : ''}`
            )
            process.exitCode = 1
            continue
        }
        targets.push({ ...match, partPath })
    }
    const requested = words.length === 0 ? folders : Array.from(new Set(targets.map((target) => target.folder)))

    if (flags.has('--examples') || flags.has('--example')) {
        return requested.forEach((folder) => printExamples(folder, exampleId))
    }

    const partTargets = targets.filter((target) => target.partPath.length > 0)
    if (partTargets.length > 0) {
        const reader = createReader(Array.from(new Set(partTargets.map((target) => target.folder))))
        for (const target of partTargets) {
            const part = reader.partType(target.folder, target.name, target.partPath)
            console.log(
                part
                    ? [...formatComponent(part, true), ...part.types.map((type) => `  ${type}`)].join('\n')
                    : `No part "${target.partPath.join('.')}" on ${target.name}.`
            )
        }
    }

    const cardFolders = requested.filter(
        (folder) =>
            words.length === 0 || targets.some((target) => target.folder === folder && target.partPath.length === 0)
    )
    const cards = readCards(cardFolders)
    const output = cards.map((card) => {
        const focus = targets.find((target) => target.folder === card.folder && target.name !== card.folder)?.name
        return formatCard(card, { showAll, focus })
    })
    if (output.length > 0) {
        console.log(output.join('\n\n'))
    }
}

main()
