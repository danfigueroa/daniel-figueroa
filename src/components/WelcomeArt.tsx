// Each row is a bitmask for a pixel glyph, most significant pixel first.
const glyphs: Record<string, number[]> = {
    D: [30, 19, 17, 17, 17, 19, 30],
    a: [0, 0, 14, 1, 15, 17, 15],
    n: [0, 0, 30, 17, 17, 17, 17],
    i: [1, 0, 1, 1, 1, 1, 1],
    e: [0, 0, 14, 17, 31, 16, 15],
    l: [2, 2, 2, 2, 2, 2, 1],
    F: [31, 16, 16, 30, 16, 16, 16],
    g: [0, 0, 15, 17, 17, 17, 15, 1, 14],
    u: [0, 0, 17, 17, 17, 17, 15],
    r: [0, 0, 11, 12, 8, 8, 8],
    o: [0, 0, 14, 17, 17, 17, 14],
    ' ': [0],
}

function lettering(name: string) {
    let x = 0
    let path = ''
    for (const letter of name) {
        const rows = glyphs[letter]
        const width = Math.max(3, ...rows).toString(2).length
        rows.forEach((row, y) => {
            for (let i = 0; i < width; i++) {
                if (row & (1 << (width - 1 - i))) path += `M${x + i} ${y}h1.16v1.16h-1.16Z`
            }
        })
        x += width + 1
    }
    return { path, x }
}
const name = lettering('Daniel Figueroa')

export function Name() {
    return (
        <h1 aria-label="Daniel Macedo Figueroa">
            <svg viewBox={`0 0 ${name.x + 5} 9.2`} aria-hidden="true">
                <path fill="currentColor" d={name.path} />
                <path fill="var(--peach)" d={`M${name.x} 6h5v1.16h-5Z`} />
            </svg>
        </h1>
    )
}
