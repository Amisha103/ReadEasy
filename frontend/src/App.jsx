// with the other imports
import Library from './Library'

// with the other useState lines
const [loggedIn, setLoggedIn] = useState(false)

// replace the existing useEffect
useEffect(() => {
  fetch('/api/hello')
  fetch('/api/me').then(r => setLoggedIn(r.ok))
}, [])

// in login(), after: const me = await fetch('/api/me')
setLoggedIn(me.ok)
{loggedIn && <Library token={token} />}