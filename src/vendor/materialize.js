// Materialize 0.100 is a classic script that writes globals, which is not
// allowed in a module: it runs as an inline script, after jQuery.
import './jquery.js'
import materialize from 'materialize-css/dist/js/materialize.min.js?raw'

const script = document.createElement('script')
script.textContent = materialize
document.head.append(script)
