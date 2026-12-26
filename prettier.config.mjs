// Formats SQL inside backticks too, when the string is marked:  /* sql */ `...`
// The plugins are imported (not just named) so this also works when VS Code
// has the parent folder open.
import * as embed from 'prettier-plugin-embed'
import sql from 'prettier-plugin-sql'

export default {
  plugins: [embed, sql],
  language: 'postgresql',
}
