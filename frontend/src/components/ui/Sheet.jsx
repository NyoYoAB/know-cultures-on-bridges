import Dialog from './Dialog.jsx'

/** Bottom sheet: a Dialog that slides up on small screens. Same props as Dialog. */
export default function Sheet(props) {
  return <Dialog {...props} variant="sheet" />
}
