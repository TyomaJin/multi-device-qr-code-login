# qrcode-auth

Sign in on a public kiosk by scanning its QR code with your phone, or by typing a 6-digit code.

## What it does

People often need to identify themselves on a shared screen without typing anything personal into it.
Here they register once on their own phone and then sign in to a kiosk by confirming on that phone.

The project has two parts: one web app, which runs as either the phone app or a kiosk depending on the URL,
and a small API server. The interface is in English.

### On the phone

- Register with a name and a 6-digit code of your choice. Each code can belong to only one user.
- The phone stays signed in between visits until you sign out.
- Scan a kiosk's QR code, either inside the app or with the phone's own camera, which opens the app.
- Confirm that you want to sign in on that kiosk. If you aren't signed in on the phone yet, you do that first.

### On the kiosk

- The login screen shows a QR code and a field for the 6-digit code. Either one signs you in.
- After login it greets you by name. It signs out when you press the button or after 30 seconds of inactivity.
- Only registered devices work, and the device's name is shown at the bottom of the screen.

### How QR login works

1. The kiosk asks the server for a login session and gets an `id` and a `secret`.
2. The `id` goes into the QR code. The `secret` stays on the kiosk.
3. The kiosk asks the server every 1.5 seconds whether the session has been approved.
4. The phone opens the link from the QR code, checks that the session is still valid and, once you confirm,
   approves it using your login token.
5. The kiosk receives your name and signs you in. It never receives your token.

A QR code works once. It is cancelled when the kiosk leaves the login screen, and dropped if the kiosk
stops asking about it for 2 minutes.

### Data

Users and their login tokens are stored in `server/users.json`, which is not meant for version control.
Pending QR sessions are kept in memory, so restarting the server replaces the codes on screen.

### Current limitations

This is not ready for real users as it is:

- Login attempts are not limited, so a 6-digit code can be guessed by a script.
- Login tokens never expire.
- Codes and tokens are stored as plain text.
- A kiosk and the phone app share one address, so run kiosks in a locked browser mode without an address bar.

## Run

Requires Node.js 22 or newer.

```sh
npm install
npm run dev
```

The app is served at `https://localhost:5173` (self-signed certificate) and the API at `http://localhost:3001`.
Phones must be on the same network; the kiosk QR code points at this computer's network address.

| URL                                   | Opens         |
| ------------------------------------- | ------------- |
| `/`                                   | phone app     |
| `/?mode=kiosk&deviceUuid=<uuid>`      | kiosk         |
| `/?mode=camera&deviceUuid=<uuid>`     | camera kiosk (currently behaves like the kiosk) |

## Kiosk devices

Registered in `server/devices.json`. Each entry has a `uuid`, a `name` and a `mode` (`kiosk` or `camera`).
Changes apply without a restart. A `deviceUuid` identifies a kiosk but does not authenticate it.

## Settings

| Variable       | Used by | Default                     |
| -------------- | ------- | --------------------------- |
| `PORT`         | server  | `3001`                      |
| `DB_FILE`      | server  | `server/users.json`         |
| `DEVICES_FILE` | server  | `server/devices.json`       |
| `API_URL`      | app dev | `http://127.0.0.1:3001`     |
| `CLIENT_URL`   | app     | address put into kiosk QR codes |

## Scripts

`npm test`, `npm run build`, `npm run lint`, `npm run format`, and `npm run check` for all checks.

## Layout

```
app/src/       React + TypeScript: phone/, kiosk/, shared/
server/src/    Express API: routes/, store/
server/test/   API tests
```
