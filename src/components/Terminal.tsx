import { useEffect, useRef, useState } from 'react'
import { commandLink, commandsEn, commandsPt, COMMAND_NAMES } from '../commands'
import { findClosestCommand, getCompletions, longestCommonPrefix } from '../commands/matching'
import { Avatar, type Reaction } from './Avatar'
import { Device } from './Device'
import { Name } from './WelcomeArt'
import { Icon } from './Icon'

const translations = {
    en: {
        role: 'Backend Software Engineer',
        focus: 'Distributed systems',
        commands: 'Available commands',
        hint: 'Click to run',
        online: 'Online',
        placeholder: 'Type a command...',
        complete: 'Autocomplete',
        history: 'History',
        run: 'Run',
        change: 'Mudar para português',
        changed: 'Language changed to English',
        unknown: 'Command not recognized',
        suggest: 'Did you mean',
        prev: 'Previous command',
        next: 'Next command',
        accept: 'Accept suggestion',
    },
    pt: {
        role: 'Engenheiro de Software Backend',
        focus: 'Sistemas distribuídos',
        commands: 'Comandos disponíveis',
        hint: 'Clique para executar',
        online: 'Online',
        placeholder: 'Digite um comando...',
        complete: 'Completar',
        history: 'Histórico',
        run: 'Executar',
        change: 'Switch to English',
        changed: 'Idioma alterado para português',
        unknown: 'Comando não reconhecido',
        suggest: 'Você quis dizer',
        prev: 'Comando anterior',
        next: 'Próximo comando',
        accept: 'Aceitar sugestão',
    },
}

type Language = keyof typeof translations
type Entry = { command?: string; html?: string; message?: string; suggestion?: string }
const shortcuts = [
    'about',
    'experience',
    'projects',
    'tech',
    'github',
    'contact',
    'help',
    'lang',
    'clear',
] as const satisfies readonly (typeof COMMAND_NAMES)[number][]

function Prompt() {
    return (
        <span className="prompt">
            <span>danfigueroa</span> <b>~</b> ❯
        </span>
    )
}

export function Terminal() {
    const [language, setLanguage] = useState<Language>(() =>
        navigator.language.startsWith('pt') ? 'pt' : 'en',
    )
    const t = translations[language]
    const [entries, setEntries] = useState<Entry[]>([])
    const [history, setHistory] = useState<string[]>([])
    const [index, setIndex] = useState(-1)
    const [input, setInput] = useState('')
    const [busy, setBusy] = useState(false)
    const inputRef = useRef<HTMLInputElement>(null)
    const body = useRef<HTMLDivElement>(null)
    const [scrolled, setScrolled] = useState(false)

    const [reaction, setReaction] = useState<{ name: Reaction; id: number }>()
    function reactTo(name: Reaction) {
        setReaction((previous) => ({ name, id: (previous?.id ?? 0) + 1 }))
    }
    const [compact, setCompact] = useState(false)
    const intro = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([item]) => setCompact(item.intersectionRatio < 0.65),
            { root: body.current, threshold: 0.65 },
        )
        const pane = body.current!
        const welcome = intro.current!
        // Short results should leave the command list visible below the header.
        const measure = () => pane.style.setProperty('--intro-height', welcome.offsetHeight + 'px')
        measure()
        const resize = new ResizeObserver(measure)
        resize.observe(welcome)
        observer.observe(welcome)
        return () => {
            observer.disconnect()
            resize.disconnect()
        }
    }, [])

    useEffect(() => {
        if (!reaction) return
        const timer = setTimeout(() => setReaction(undefined), 1600)
        return () => clearTimeout(timer)
    }, [reaction])

    const avatarProps = { reaction: reaction?.name, sequence: reaction?.id, typing: !!input }

    useEffect(() => {
        document.documentElement.lang = language
    }, [language])
    useEffect(() => {
        if (matchMedia('(pointer:fine)').matches) inputRef.current?.focus()
        const viewport = window.visualViewport
        if (!viewport) return
        const resize = () => {
            document.documentElement.style.setProperty('--vvh', viewport.height + 'px')
            document.documentElement.classList.toggle(
                'keyboard',
                viewport.height < window.innerHeight - 120 && viewport.scale === 1,
            )
        }
        resize()
        viewport.addEventListener('resize', resize)
        return () => viewport.removeEventListener('resize', resize)
    }, [])

    useEffect(() => {
        const pane = body.current!
        const last = pane.lastElementChild as HTMLElement
        pane.scrollTop = entries.length ? last.offsetTop - 16 : 0
    }, [entries])

    const suggestion =
        input && !/\s/.test(input)
            ? COMMAND_NAMES.find((name) => name.startsWith(input.toLowerCase()))
            : undefined
    const ghost = suggestion?.slice(input.length)
    const append = (entry: Entry) => setEntries((list) => [...list, entry])

    async function execute(command: string) {
        if (busy || !command) return
        const key = command.toLowerCase()
        const name = COMMAND_NAMES.find((item) => item === key)
        reactTo(key === 'language' ? 'lang' : (name ?? 'error'))
        setInput('')
        setIndex(-1)
        setHistory((list) => [command, ...list.filter((item) => item !== command)].slice(0, 50))
        if (matchMedia('(pointer:fine)').matches) inputRef.current?.focus()
        if (key === 'clear') {
            setEntries([])
        } else if (key === 'lang' || key === 'language') {
            const next = language === 'pt' ? 'en' : 'pt'
            setLanguage(next)
            append({ command, message: translations[next].changed })
        } else if (name) {
            setBusy(true)
            try {
                const commands = language === 'en' ? commandsEn : commandsPt
                append({ command, html: await commands[key]() })
            } finally {
                setBusy(false)
            }
        } else {
            append({
                command,
                message: t.unknown,
                suggestion: findClosestCommand(key, COMMAND_NAMES),
            })
        }
    }

    function complete() {
        const matches = getCompletions(input, COMMAND_NAMES)
        const prefix = longestCommonPrefix(matches)
        if (matches.length === 1 || prefix.length > input.trim().length) setInput(prefix)
        else if (matches.length) append({ html: matches.map(commandLink).join(' &nbsp; ') })
    }

    function recall(direction: number) {
        const next = Math.min(history.length - 1, Math.max(-1, index + direction))
        setIndex(next)
        setInput(history[next] ?? '')
    }

    function keyDown(e: React.KeyboardEvent<HTMLInputElement>) {
        if (e.nativeEvent.isComposing) return
        if (e.key === 'Tab' && !e.shiftKey) complete()
        else if (e.key === 'ArrowUp') recall(1)
        else if (e.key === 'ArrowDown') recall(-1)
        else if (
            e.key === 'ArrowRight' &&
            ghost &&
            suggestion &&
            e.currentTarget.selectionStart === input.length
        )
            setInput(suggestion)
        else if (e.key === 'Enter') execute(input.trim())
        else return
        e.preventDefault()
    }

    return (
        <Device>
            <main>
                <header>
                    {compact ? (
                        <Avatar compact {...avatarProps} />
                    ) : (
                        <div className="lights" aria-hidden="true">
                            <i />
                            <i />
                            <i />
                        </div>
                    )}
                    <div className="title">
                        <Icon name="terminal" />
                        danfigueroa — zsh
                    </div>
                    <button
                        className="language"
                        title={t.change}
                        aria-label={t.change}
                        onClick={() => {
                            setLanguage(language === 'pt' ? 'en' : 'pt')
                            reactTo('lang')
                        }}
                    >
                        <Icon name="globe" />
                        {language.toUpperCase()}
                    </button>
                </header>
                <div
                    className="body"
                    ref={body}
                    onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 45)}
                    onClick={(e) => {
                        const target = e.target as HTMLElement
                        const cmd = target.closest<HTMLElement>('[data-cmd]')?.dataset.cmd
                        if (cmd) execute(cmd)
                        else if (
                            !target.closest('a,button') &&
                            !window.getSelection()?.toString() &&
                            matchMedia('(pointer:fine)').matches
                        )
                            inputRef.current?.focus()
                    }}
                >
                    <section className="welcome">
                        <div className="intro" ref={intro}>
                            <Name />
                            <h2>{t.role}</h2>
                            <p>Node.js · TypeScript · Go · {t.focus} · Cloud</p>
                            <Avatar {...avatarProps} />
                        </div>
                        <div className="heading">
                            <h3>
                                <Icon name="terminal" />
                                {t.commands}
                            </h3>
                            <span>{t.hint}</span>
                        </div>
                        <div className="commands">
                            {shortcuts.map((name) => (
                                <button key={name} data-cmd={name}>
                                    <Icon name={name} />
                                    {name}
                                    <Icon name="enter" />
                                </button>
                            ))}
                        </div>
                    </section>
                    {entries.map((entry, i) => (
                        <article key={i} aria-live="polite">
                            {entry.command && (
                                <div className="echo">
                                    <Prompt /> {entry.command}
                                </div>
                            )}
                            {entry.html && <div dangerouslySetInnerHTML={{ __html: entry.html }} />}
                            {entry.message}
                            {entry.suggestion && (
                                <div>
                                    {t.suggest}{' '}
                                    <button className="cmd-link" data-cmd={entry.suggestion}>
                                        {entry.suggestion}
                                    </button>
                                    ?
                                </div>
                            )}
                        </article>
                    ))}
                </div>
                <div className="input-row" onClick={() => inputRef.current?.focus()}>
                    <Prompt />
                    <div className="field">
                        <input
                            ref={inputRef}
                            aria-label={t.placeholder}
                            value={input}
                            maxLength={128}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={keyDown}
                            autoCapitalize="none"
                            autoComplete="off"
                            autoCorrect="off"
                            spellCheck="false"
                            enterKeyHint="go"
                        />
                        {!input && (
                            <span className="placeholder">
                                <i />
                                {t.placeholder}
                            </span>
                        )}
                        {ghost && (
                            <span className="ghost">
                                <span>{input}</span>
                                <span onClick={() => setInput(suggestion!)}>{ghost}</span>
                            </span>
                        )}
                    </div>
                    {scrolled && !input ? (
                        <button
                            title={t.commands}
                            aria-label={t.commands}
                            className="back"
                            onClick={(e) => {
                                e.stopPropagation()
                                body.current!.scrollTop = 0
                                body.current!.querySelector('button')?.focus({
                                    preventScroll: true,
                                })
                            }}
                        >
                            <Icon name="menu" />
                            <span>{t.commands}</span>
                        </button>
                    ) : (
                        <button aria-label={t.run} onClick={() => execute(input.trim())}>
                            <Icon name="enter" />
                        </button>
                    )}
                </div>
                <footer>
                    <div className="keys">
                        <kbd>Tab</kbd>
                        {t.complete}
                        <kbd>↑ ↓</kbd>
                        {t.history}
                        <kbd>Enter</kbd>
                        {t.run}
                    </div>
                    <div className="touch">
                        {(
                            [
                                ['Tab', t.complete, complete],
                                ['↑', t.prev, () => recall(1)],
                                ['↓', t.next, () => recall(-1)],
                                ['→', t.accept, () => setInput(suggestion || input)],
                            ] as const
                        ).map(([key, label, action]) => (
                            <button
                                key={key}
                                aria-label={label}
                                onPointerDown={(e) => e.preventDefault()}
                                onClick={action}
                            >
                                {key}
                            </button>
                        ))}
                    </div>
                    <span className="online">{t.online}</span>
                </footer>
            </main>
        </Device>
    )
}
