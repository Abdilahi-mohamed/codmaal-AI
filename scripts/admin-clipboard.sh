#!/usr/bin/env bash
# Generate Render admin settings without displaying the password.
set -euo pipefail
cd "$(dirname "$0")/.."
username=${1:?Usage: bash scripts/admin-clipboard.sh USERNAME}
if [[ ! "$username" =~ ^[A-Za-z0-9_.-]{1,150}$ ]]; then
  echo 'Invalid username.' >&2
    exit 1
    fi
    command -v clip.exe >/dev/null || { echo 'Windows clipboard unavailable.' >&2; exit 1; }
    read -r -s -p 'Admin password: ' first
    printf '\n' >&2
    read -r -s -p 'Repeat password: ' second
    printf '\n' >&2
    if [[ -z "$first" || "$first" != "$second" || ${#first} -gt 128 ]]; then
      echo 'Passwords do not match or are invalid.' >&2
        exit 1
        fi
        CODMAAL_SETUP_PASSWORD="$first" CODMAAL_SETUP_USERNAME="$username" node --input-type=module -e 'import {randomBytes} from "node:crypto"; import {derive} from "./backend/src/modules/auth/credentials.js"; const salt=randomBytes(16).toString("hex"); const hash=(await derive(process.env.CODMAAL_SETUP_PASSWORD,salt,64)).toString("hex"); process.stdout.write(`PLATFORM_ADMIN_USERNAME=${process.env.CODMAAL_SETUP_USERNAME}\nPLATFORM_ADMIN_PASSWORD_SALT=${salt}\nPLATFORM_ADMIN_PASSWORD_HASH=${hash}\n`);' | clip.exe
        unset first second
        echo 'Settings copied. Paste into Render, then clear the clipboard.'
        