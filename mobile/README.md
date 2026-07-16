# Zanzibar Mobile

The customer & fundi mobile app for the Zanzibar property & construction
marketplace. One app, **two modes**, chosen by who signs in:

- **Customer mode** — browse admin-curated land & houses and verified fundis,
  request viewings, submit buyer leads, request a fundi, and track everything
  under *Requests*.
- **Fundi mode** — sign in (accounts are admin-provisioned), see incoming job
  requests, accept / decline / complete them, and manage a limited profile.

Built with **Flutter + Riverpod + go_router + Dio**, on the same navy + ochre
design system as the admin dashboard (see [`../DESIGN.md`](../DESIGN.md)).

## Architecture

```
lib/
  core/            config (env), theme (navy+ochre), network (Dio + auth
                   interceptor + error envelope), storage (secure token),
                   router (go_router, role-based shells), utils
  shared/          models (DTOs + enums), reusable widgets (states, badges,
                   skeletons, photos)
  features/
    auth/          landing, customer login/register, fundi login, session
    listings/      browse + detail + request-viewing        (customer)
    fundis_directory/ browse + detail + request-fundi       (customer)
    buyer_leads/   "what are you looking for" form           (customer)
    my_requests/   tracked fundi/viewing/buyer submissions   (customer)
    profile/       account, edit, change password            (customer)
    customer/      bottom-tab shell
    fundi_mode/    jobs (accept/reject/complete), profile, shell   (fundi)
```

State is Riverpod; navigation is `go_router` with an auth redirect that keeps
each role inside its own tab shell. Every remote fetch renders explicit
loading / empty / error states (see `shared/widgets`), and every action gives a
toast; destructive actions confirm.

## Running it

The app talks to the NestJS API in [`../backend`](../backend). Start that first
(`npm run start:dev`, serves `http://localhost:3001/api`) and seed it
(`npm run db:seed`).

```bash
flutter pub get

# Android emulator (10.0.2.2 maps to the host's localhost — the default):
flutter run

# Physical device / custom host — point at your machine's LAN IP:
flutter run --dart-define=API_BASE_URL=http://192.168.1.20:3001/api
```

### Seeded test accounts

| Role | Email | Password |
|---|---|---|
| Customer | `amina@zanzibar.local` | `customer1234` |
| Fundi | `juma@zanzibar.local` | `fundi1234` |
| Fundi | `fatma@zanzibar.local` | `fundi1234` |

Or register a fresh customer from the app. Fundis never self-register — an admin
provisions their login via `PATCH /fundis/:id/account`.

## Quality

```bash
flutter analyze   # clean
flutter test      # models, formatters, and widget-state tests
```
