import { useEffect, useRef } from 'react'

// Draw on a low-resolution grid to keep the silhouette crisp at any size.
function paint(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')!
    const scale = Math.max(2, Math.round(canvas.clientWidth / 540))
    const w = (canvas.width = Math.ceil(canvas.clientWidth / scale))
    const h = (canvas.height = Math.ceil(canvas.clientHeight / scale))
    let seed = 75
    function random() {
        seed = (seed * 16807) % 2147483647
        return seed / 2147483647
    }
    function rect(
        color: string | CanvasGradient,
        x: number,
        y: number,
        width: number,
        height: number,
    ) {
        ctx.fillStyle = color
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(width), Math.round(height))
    }
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    const colors = [
        '#30265f',
        '#66418d',
        '#a359a1',
        '#ef7999',
        '#ffab89',
        '#ffcc91',
        '#ff9986',
        '#aa5aa0',
        '#51387a',
        '#241e50',
        '#14132e',
    ]
    colors.forEach((c, i) => sky.addColorStop(i / 10, c))
    rect(sky, 0, 0, w, h)
    for (let i = 0; i < (w * h) / 850; i++) {
        const x = random() * w,
            y = random() * h * 0.32
        rect('#ffe5d4aa', x, y, 1, 1)
        if (random() < 0.08) {
            rect('#fff1d57a', x - 1, y, 3, 1)
            rect('#fff1d57a', x, y - 1, 1, 3)
        }
    }
    const sx = w * 0.08,
        sy = h * 0.425,
        r = Math.min(w * 0.046, h * 0.079)
    const halo = ctx.createRadialGradient(sx, sy, r, sx, sy, r * 2.6)
    halo.addColorStop(0, '#ffdd7988')
    halo.addColorStop(1, '#ffba6400')
    rect(halo, 0, 0, w, h)
    for (let i = -Math.floor(r); i <= r; i++) {
        const half = Math.round(Math.sqrt(r * r - i * i))
        if (i < r * 0.24 || i % 5)
            rect(i < 0 ? '#fff4b5' : '#ffe39b', sx - half, sy + i, 2 * half, 1)
    }
    // Overlapping banks of clouds with sunlit lower edges.
    for (let i = 0; i < 36; i++) {
        const x = random() * w,
            y = Math.round((0.08 + random() * 0.38) * h)
        const size = (random() + 0.3) * w * 0.095
        const shade = y < h * 0.25 ? '#b060aaa6' : '#ff97a1'
        for (let j = 0; j < size; j++) {
            const t = j / size
            const rise = Math.round(
                size *
                    0.14 *
                    Math.sin(t * Math.PI) *
                    (1 + 0.33 * Math.sin(t * 14) + 0.2 * Math.cos(t * 33)),
            )
            rect(shade, x + j, y - rise, 1, rise)
        }
        rect('#ffb49c88', x - 3, y, size + 6, 1)
        rect('#ffb59c88', x + size * 0.45, y + 3, size * 0.75, 1)
    }
    const water = Math.round(0.68 * h)
    for (let i = 0; i < 650; i++) {
        rect(
            random() < 0.5 ? '#ffc1ad44' : '#44256030',
            random() * w,
            water + random() * 0.27 * h,
            random() * 14,
            1,
        )
    }
    for (let i = 0; i < 90; i++) {
        rect(
            '#ffd19888',
            sx + (random() - 0.6) * r * 2,
            water + random() * h * 0.17,
            random() * r,
            1,
        )
    }
    function pine(x: number, y: number, size: number, color: string) {
        rect(color, x, y - size, 1, size + 1)
        for (let j = 2; j < size * 0.91; j++) {
            const radius = Math.floor(j * (0.09 + random() * 0.12))
            rect(color, x - radius, y - size + j, 2 * radius + 1, 1)
        }
    }
    const layers = ['#bc5d8c', '#854782', '#523573', '#32245b', '#1b173f', '#100f29']
    layers.forEach((color, layer) => {
        let noise = 0
        for (let x = 0; x < w; x++) {
            const edge = Math.abs((2 * x) / w - 1)
            const waves =
                Math.sin(x * 0.045 + layer * 4) +
                0.42 * Math.sin(x * 0.093 + layer) +
                0.2 * Math.cos(x * 0.21)
            noise = noise * 0.94 + random() * 1.5 - 0.75
            const y = Math.round(
                h * (0.57 + layer * 0.062 - 0.095 * edge ** 4 + 0.032 * waves) + noise,
            )
            if (layer < 3) {
                if (y < water) rect(color, x, y, 1, water - y)
            } else {
                const bank = Math.round(
                    h * (1.05 - (0.42 - (layer - 3) * 0.075) * edge ** 3 + 0.025 * waves) + noise,
                )
                rect(color, x, bank, 1, h)
                if (random() < 0.32)
                    pine(x, bank + 2, h * (0.03 + random() * 0.026) * (layer - 2), color)
            }
        }
    })
    for (const x of [0.014, 0.048, 0.11, 0.882, 0.944, 0.981]) {
        const height = h * (0.55 - Math.min(x, 1 - x) * 2.6)
        pine(Math.round(x * w), h, Math.round(height), '#100f29')
    }
}

export function Landscape() {
    const canvas = useRef<HTMLCanvasElement>(null)
    useEffect(() => {
        const draw = () => paint(canvas.current!)
        draw()
        window.addEventListener('resize', draw)
        return () => window.removeEventListener('resize', draw)
    }, [])
    return (
        <div className="landscape" aria-hidden="true">
            <canvas ref={canvas} />
            <i />
            <i />
            <i />
            <i />
            <i />
        </div>
    )
}
