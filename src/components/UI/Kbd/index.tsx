import React from 'react'
import { capitalizeFirstLetter, cn } from '../../../utils'
import { useSyncExternalStore } from '../utils'

type KeySize = 'sm' | 'md'
type Platform = 'mac' | 'other'
export type KbdProps = React.HTMLAttributes<HTMLElement> & { size?: KeySize; pressKey?: string | false }
export type ShortcutProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'children'> & {
    keys: readonly string[]
    size?: KeySize
    platform?: Platform
    pressEffect?: boolean
}

type KeyLabel = [symbol: string, name: string]

const neverChanges = () => () => undefined
const userPlatform = (): Platform => (/mac|iphone|ipad/i.test(navigator.userAgent) ? 'mac' : 'other')
const serverPlatform = (): Platform => 'mac'

const arrowKeys: Record<string, KeyLabel> = {
    arrowup: ['↑', 'Up arrow'],
    arrowdown: ['↓', 'Down arrow'],
    arrowleft: ['←', 'Left arrow'],
    arrowright: ['→', 'Right arrow'],
    up: ['↑', 'Up arrow'],
    down: ['↓', 'Down arrow'],
    left: ['←', 'Left arrow'],
    right: ['→', 'Right arrow'],
}

const sharedKeys: Record<string, KeyLabel> = {
    ...arrowKeys,
    escape: ['Esc', 'Escape'],
    esc: ['Esc', 'Escape'],
    space: ['Space', 'Space'],
}

const macKeys: Record<string, KeyLabel> = {
    ...sharedKeys,
    meta: ['⌘', 'Command'],
    cmd: ['⌘', 'Command'],
    ctrl: ['⌃', 'Control'],
    alt: ['⌥', 'Option'],
    option: ['⌥', 'Option'],
    shift: ['⇧', 'Shift'],
    enter: ['↵', 'Return'],
    tab: ['⇥', 'Tab'],
    backspace: ['⌫', 'Delete'],
    delete: ['⌦', 'Forward delete'],
}

const otherKeys: Record<string, KeyLabel> = {
    ...sharedKeys,
    meta: ['Ctrl', 'Control'],
    cmd: ['Ctrl', 'Control'],
    ctrl: ['Ctrl', 'Control'],
    alt: ['Alt', 'Alt'],
    option: ['Alt', 'Alt'],
    shift: ['Shift', 'Shift'],
    enter: ['Enter', 'Enter'],
    tab: ['Tab', 'Tab'],
    backspace: ['Backspace', 'Backspace'],
    delete: ['Del', 'Delete'],
}

const symbolKeys = new Set(Object.values(macKeys).map(([symbol]) => symbol))

function keyLabel(key: string, platform: Platform): KeyLabel {
    const known = (platform === 'mac' ? macKeys : otherKeys)[key.toLowerCase()]
    if (known) return known
    const display = capitalizeFirstLetter(key)
    return [display, display]
}

const eventKeyNames: Record<string, string> = {
    cmd: 'meta',
    ctrl: 'control',
    option: 'alt',
    esc: 'escape',
    return: 'enter',
    up: 'arrowup',
    down: 'arrowdown',
    left: 'arrowleft',
    right: 'arrowright',
}

const symbolKeyNames = new Map(Object.entries(macKeys).map(([key, [symbol]]) => [symbol.toLowerCase(), key]))

function eventKeyName(key: string, platform: Platform): string {
    const name = key.toLowerCase()
    const eventKey = eventKeyNames[name] ?? name
    return eventKey === 'meta' && platform === 'other' ? 'control' : eventKey
}

function labelKeyName(label: React.ReactNode): string | undefined {
    if (typeof label !== 'string') return undefined
    const text = label.trim().toLowerCase()
    return eventKeyName(text in macKeys ? text : symbolKeyNames.get(text) ?? text, 'mac')
}

const keysDown = new Map<string, string[]>()
const keyListeners = new Set<() => void>()

const keyNamesOf = (event: KeyboardEvent): string[] => [
    (event.key ?? '').toLowerCase(),
    (event.code ?? '').replace(/^(Key|Digit)/, '').toLowerCase(),
]

function notifyKeyListeners(): void {
    keyListeners.forEach((listener) => listener())
}

function onKeyDown(event: KeyboardEvent): void {
    if (event.repeat) return
    keysDown.set(event.code, keyNamesOf(event))
    notifyKeyListeners()
}

const isModifierCode = (code: string): boolean => /^(Shift|Control|Alt)/.test(code)

function onKeyUp(event: KeyboardEvent): void {
    if (event.key === 'Meta') {
        keysDown.forEach((_, code) => !isModifierCode(code) && keysDown.delete(code))
    } else {
        keysDown.delete(event.code)
    }
    notifyKeyListeners()
}

function releaseAllKeys(): void {
    keysDown.clear()
    notifyKeyListeners()
}

function subscribeToKeys(listener: () => void): () => void {
    if (keyListeners.size === 0) {
        window.addEventListener('keydown', onKeyDown, true)
        window.addEventListener('keyup', onKeyUp, true)
        window.addEventListener('blur', releaseAllKeys)
    }
    keyListeners.add(listener)
    return () => {
        keyListeners.delete(listener)
        if (keyListeners.size > 0) return
        window.removeEventListener('keydown', onKeyDown, true)
        window.removeEventListener('keyup', onKeyUp, true)
        window.removeEventListener('blur', releaseAllKeys)
        keysDown.clear()
    }
}

const neverPressed = () => false

function useKeyDown(keyName: string | undefined): boolean {
    return useSyncExternalStore(
        keyName ? subscribeToKeys : neverChanges,
        () => keyName !== undefined && Array.from(keysDown.values()).some((names) => names.includes(keyName)),
        neverPressed
    )
}

const pressedKeycap =
    'data-[pressed]:translate-y-px data-[pressed]:border-b data-[pressed]:border-green/60 data-[pressed]:bg-green/25 data-[pressed]:text-primary data-[pressed]:shadow-none dark:data-[pressed]:bg-green/30 dark:data-[pressed]:shadow-none'

const keycapSizes: Record<KeySize, string> = {
    sm: 'h-[18px] min-w-[18px] px-[3px] text-11',
    md: 'h-[22px] min-w-[22px] px-[5px] text-[12px]',
}

const Keycap = React.forwardRef<HTMLElement, KbdProps>(function Kbd(
    { size = 'md', pressKey, className, ...props },
    ref
) {
    const pressed = useKeyDown(pressKey === false ? undefined : pressKey ?? labelKeyName(props.children))
    return (
        <kbd
            ref={ref}
            data-pressed={pressed ? '' : undefined}
            className={cn(
                'transition-[transform,background-color,border-color] duration-75 ease-out motion-reduce:transition-none',
                pressedKeycap,
                'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-[4px] border border-b-2 border-[rgb(var(--text-primary)/0.16)] border-b-[rgb(var(--text-primary)/0.3)] bg-white/60 align-middle font-code font-normal leading-none text-secondary shadow-[inset_0_1px_0_rgb(255_255_255/0.6)] dark:bg-white/[0.08] dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]',
                keycapSizes[size],
                className
            )}
            {...props}
        />
    )
})

const Shortcut = React.forwardRef<HTMLSpanElement, ShortcutProps>(function Shortcut(
    { keys, size = 'md', platform: fixedPlatform, pressEffect = true, className, ...props },
    ref
) {
    const detectedPlatform = useSyncExternalStore(neverChanges, userPlatform, serverPlatform)
    const platform = fixedPlatform ?? detectedPlatform
    const labels = keys.map((key) => keyLabel(key, platform))
    return (
        <span
            ref={ref}
            role="group"
            aria-label={labels.map(([, name]) => name).join(' + ')}
            className={cn('inline-flex items-center gap-1 align-middle', className)}
            {...props}
        >
            {labels.map(([symbol], index) => (
                <Keycap
                    key={index}
                    size={size}
                    pressKey={pressEffect && eventKeyName(keys[index], platform)}
                    aria-hidden="true"
                    className={cn(symbolKeys.has(symbol) && symbol.length === 1 && 'font-sans')}
                >
                    {symbol}
                </Keycap>
            ))}
        </span>
    )
})

export const Kbd = Object.assign(Keycap, { Shortcut })
