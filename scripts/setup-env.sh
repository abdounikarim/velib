#!/bin/sh
# Creates .env from .env.example and asks for each empty variable.
#
# A value already set in .env is kept. A variable exported in the shell
# (for example VITE_GOOGLE_MAPS_API_KEY=... task install) is used as is.
# Press Enter to leave a variable empty and fill it in .env later.
set -eu

example=.env.example
target=.env

[ -f "$target" ] || cp "$example" "$target"

# Only ask when someone can answer.
interactive=false
[ -t 0 ] && interactive=true

# Sets NAME=value in .env, keeping the other lines.
set_value() {
  tmp="$target.tmp"
  awk -v name="$1" -v value="$2" '
    index($0, name "=") == 1 { print name "=" value; found = 1; next }
    { print }
    END { if (!found) print name "=" value }
  ' "$target" > "$tmp"
  mv "$tmp" "$target"
}

hint=''
while IFS= read -r line || [ -n "$line" ]; do
  case "$line" in
    '#'*)
      # The comment above a variable says where to get it.
      text=$(printf '%s' "$line" | sed 's/^#[[:space:]]*//')
      hint="${hint:+$hint }$text"
      continue
      ;;
    *=*) ;;
    *)
      hint=''
      continue
      ;;
  esac

  name=${line%%=*}
  current=$(sed -n "s/^$name=//p" "$target" | tail -n 1)
  from_shell=$(printenv "$name" || true)

  if [ -n "$from_shell" ]; then
    set_value "$name" "$from_shell"
    echo "$name: taken from the environment."
  elif [ -n "$current" ]; then
    echo "$name: already set in $target."
  elif [ "$interactive" = true ]; then
    echo
    [ -n "$hint" ] && echo "$hint"
    printf '%s (Enter to skip): ' "$name"
    # Keys are secrets: do not show them on screen.
    stty -echo 2>/dev/null || true
    IFS= read -r value < /dev/tty || value=''
    stty echo 2>/dev/null || true
    echo
    if [ -n "$value" ]; then
      set_value "$name" "$value"
      echo "$name: saved in $target."
    else
      echo "$name: left empty, fill it in $target later."
    fi
  else
    echo "$name: empty, fill it in $target."
  fi
  hint=''
done < "$example"
