function hashCode(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash)
    hash |= 0
  }
  return hash
}

const COLORS = [
  '#1abc9c', '#2ecc71', '#3498db', '#9b59b6', '#e67e22',
  '#e74c3c', '#1abc9c', '#16a085', '#27ae60', '#2980b9',
  '#8e44ad', '#f39c12', '#d35400', '#c0392b', '#2c3e50',
]

function getColorFromName(name: string): string {
  const index = Math.abs(hashCode(name)) % COLORS.length
  return COLORS[index]
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function UserAvatar({
  fullName,
  avatarUrl,
  size = 40,
}: {
  fullName: string | null
  avatarUrl: string | null
  size?: number
}) {
  const name = fullName || 'User'

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={name}
        width={size}
        height={size}
        style={{ borderRadius: '50%' }}
      />
    )
  }

  const bgColor = getColorFromName(name)
  const initials = getInitials(name)

  return (
    <div
      role="img"
      aria-label={name}
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        backgroundColor: bgColor,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.4,
        fontWeight: 600,
      }}
    >
      {initials}
    </div>
  )
}
