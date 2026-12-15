import { Icon } from './Icon'
import type { COMMAND_NAMES } from '../commands'
import './Avatar.css'

export type Reaction = (typeof COMMAND_NAMES)[number] | 'error'

type Props = {
    sequence?: number
    reaction?: Reaction
    typing: boolean
    compact?: boolean
}

// Pixel coordinates match the two lenses in the 384px portrait.
function Eye({ right, down }: { right: boolean; down: boolean }) {
    return (
        <g transform={right ? 'translate(384 0) scale(-1 1)' : undefined}>
            {down && (
                <g>
                    <path fill="#b96047" d="M124 164h7v-5h33v4h5v4h4v8h-54v-7h5z" />
                    <path fill="#ffe1d0" d="M128 168h36v7h-36z" />
                    <path
                        fill="#211326"
                        d="M119 170h6v-4h7v-3h31v3h6v4h3v4h-6v-4h-9v6h-21v-6h-10v4h-7z"
                    />
                    <path fill="#fff" d="M144 169h4v4h-4z" />
                </g>
            )}
            <g className="lid">
                <path fill="#b96047" d="M124 164h7v-5h33v4h5v4h4v10h-54v-10h5z" />
                <path
                    fill="#31172a"
                    d="M119 166h6v3h8v3h26v-3h7v-3h6v6h-7v3h-6v2h-28v-3h-7v-3h-5z"
                />
            </g>
        </g>
    )
}

function Signal({ reaction }: { reaction: Reaction }) {
    if (reaction === 'error') return <span className="question">?</span>
    if (reaction === 'contact' || reaction === 'about')
        return (
            <svg viewBox="0 0 13 12" fill="#ff8da6">
                <path d="M1 1h4v1h1v1h1V2h1V1h4v1h1v4h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5v-1H4V9H3V8H2V7H1V6H0V2h1z" />
            </svg>
        )
    if (reaction === 'clear') return <span>✦</span>
    return <Icon name={reaction} />
}

export function Avatar({ reaction, sequence, typing, compact }: Props) {
    const happy = reaction === 'about' || reaction === 'contact' || reaction === 'clear'
    return (
        <div className={compact ? 'mini-avatar' : 'avatar'} aria-hidden="true">
            <div className="portrait" key={sequence} data-reaction={reaction}>
                <svg viewBox="0 0 384 384" shapeRendering="crispEdges">
                    <image href="/daniel.webp" width="384" height="384" />
                    <Eye right={false} down={typing} />
                    <Eye right down={typing} />
                    {happy && (
                        <g>
                            <path
                                fill="#341522"
                                d="M148 243h9v4h71v-4h8v8h-5v3h-6v4h-9v4h-47v-4h-9v-4h-7v-4h-5z"
                            />
                            <path fill="#fff0dc" d="M159 248h66v4h-6v3h-54v-3h-6z" />
                        </g>
                    )}
                    {reaction === 'error' && (
                        <path fill="#351725" d="M180 249h5v-4h14v4h5v9h-5v4h-14v-4h-5z" />
                    )}
                </svg>
                {reaction && (
                    <span className="signal">
                        <Signal reaction={reaction} />
                    </span>
                )}
            </div>
        </div>
    )
}
