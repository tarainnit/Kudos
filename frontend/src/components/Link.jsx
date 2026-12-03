import { useNav } from '../lib/nav'

// A real <a href>, so "open in new tab" works, but normal clicks navigate without a reload.
export default function Link({ to, children, ...rest }) {
  const { go } = useNav()
  const onClick = (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    go(to)
  }
  return <a href={to} onClick={onClick} {...rest}>{children}</a>
}
