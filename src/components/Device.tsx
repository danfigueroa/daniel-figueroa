import { useEffect, useState } from 'react'
import { Landscape } from './Landscape'

export function Device({ children }: { children: React.ReactNode }) {
    const [time, setTime] = useState(new Date())
    useEffect(() => {
        const timer = setInterval(() => setTime(new Date()), 10000)
        return () => clearInterval(timer)
    }, [])
    return (
        <div className="device">
            <div className="screen">
                <Landscape />
                <div className="status" aria-hidden="true">
                    <strong>
                        <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 6c0-3 2-5 5-5 0 3-2 5-5 5Zm0 2c-2 0-3-2-6-1-5 2-4 9 0 14 2 3 4 0 6 0s4 3 6 0q2-2 3-5c-4-1-5-6-1-8-3-4-6 0-8 0Z" />
                        </svg>
                        Terminal
                    </strong>
                    <div className="notch" />
                    <time>
                        {time.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            hour12: false,
                        })}
                    </time>
                    <svg viewBox="0 0 52 16" height="16" fill="currentColor">
                        <path d="M1 5Q9-2 17 5L15 7Q9 2 3 7ZM4 8Q9 4 14 8L12 10Q9 8 6 10ZM7 11Q9 9 11 11L9 14Z" />
                        <rect
                            x="26"
                            y="3"
                            width="22"
                            height="10"
                            fill="none"
                            stroke="currentColor"
                            rx="2"
                        />
                        <rect x="28" y="5" width="17" height="6" rx="1" />
                        <path d="M50 6h1v4h-1z" />
                    </svg>
                </div>
                {children}
            </div>
            <div className="base" />
        </div>
    )
}
