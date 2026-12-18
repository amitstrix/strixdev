# Strix Dev Private Limited

Public company website and employee operations portal built with Laravel, Inertia, React, TypeScript, and Tailwind CSS.

## Requirements

- PHP 8.3 or newer with the extensions required by Laravel
- Composer
- Node.js 22 or newer and npm
- MySQL 8.0+ for a persistent deployment database (SQLite is used by the automated tests)
- A reachable SMTP server for outbound mail

## Local setup

```sh
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Configure the database values in `.env`, then run:

```sh
php artisan migrate --seed
npm run build
```

The seed creates the role and permission catalog and starter public services and leave types. Public self-registration is disabled. To bootstrap the first administrator, open `php artisan tinker` on the server and run:

```php
$password = Illuminate\Support\Str::password(32);
$user = App\Models\User::create([
    'name' => 'Site Administrator',
    'email' => 'admin@example.com',
    'password' => $password,
    'email_verified_at' => now(),
]);
$user->roles()->sync([App\Models\Role::where('slug', 'super-admin')->value('id')]);
$password;
```

Save the generated password in a password manager and sign in with that account. Replace the example email with the administrator's real address before running the commands.

For development, run `composer dev` to start the Laravel server, queue worker, log tail, and Vite. For a separately managed worker, run:

```sh
php artisan queue:work --tries=3
```

## Outbound email

Set `MAIL_MAILER=smtp`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_SCHEME`, and a verified `MAIL_FROM_ADDRESS` in the deployment environment. Set `COMPANY_CONTACT_EMAIL` to receive website enquiry alerts. Notifications are queued; keep a queue worker running. Delivery attempts and outcomes appear in the email log for authorized staff.

## Tests and checks

```sh
php artisan test
composer lint:check
composer types:check
npm run check
npm run types:check
```

The feature tests use an isolated SQLite database. A passing SQLite test suite does not verify connectivity or behavior against a production MySQL service.

## Deployment notes

Set `APP_ENV=production`, `APP_DEBUG=false`, a unique `APP_KEY`, the production database and SMTP credentials, and configure HTTPS before deploying. Run `php artisan migrate --force`, build the frontend assets with `npm run build`, and operate a persistent queue worker. Store private employee and leave documents on a private disk; do not expose them through the public web root.
