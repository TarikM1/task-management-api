# Task Management API

A REST API for managing projects and tasks, built with Laravel as a backend practice project.

## Tech Stack

- PHP 8.4 / Laravel 13
- MySQL
- Laravel Sanctum for token authentication
- PHPUnit with SQLite for tests

## Features

- Register, log in and log out
- Create, view, update and delete projects
- Manage tasks inside projects
- Task statuses: `todo`, `in_progress`, `done`
- Task priorities: `low`, `medium`, `high`
- Users can only access their own projects and tasks

## Installation

```bash
composer install
cp .env.example .env
php artisan key:generate
```

Create a MySQL database and set its connection details in `.env`, then run:

```bash
php artisan migrate
php artisan serve
```

The API runs at `http://127.0.0.1:8000/api` by default. Use a compatible PHP version (8.4 was used during development).

## API Routes

| Method | Endpoint |
| --- | --- |
| POST | `/api/register` |
| POST | `/api/login` |
| GET | `/api/me` |
| POST | `/api/logout` |
| GET, POST | `/api/projects` |
| GET, PATCH, DELETE | `/api/projects/{id}` |
| GET, POST | `/api/projects/{projectID}/tasks` |
| GET, PATCH, DELETE | `/api/projects/{projectID}/tasks/{taskID}` |

Except for registration and login, these endpoints require a Sanctum token:

```http
Authorization: Bearer YOUR_TOKEN
```

## Tests

```bash
php artisan test
```

The test suite uses an in-memory SQLite database. At the last local run, all 10 tests passed (59 assertions).
