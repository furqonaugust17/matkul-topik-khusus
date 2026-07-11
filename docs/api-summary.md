# EventHub API Summary

This document provides a summary of all API endpoints available in the EventHub system.

## App

| Method | Path | Description | Role |
|---|---|---|---|
| `GET` | `/` | No description | Public |

## Auth

| Method | Path | Description | Role |
|---|---|---|---|
| `POST` | `/api/v1/auth/register` | Registrasi user baru | Public |
| `POST` | `/api/v1/auth/verify-email` | Verifikasi email pengguna | Public |
| `POST` | `/api/v1/auth/resend-verification` | Kirim ulang email verifikasi | Public |
| `POST` | `/api/v1/auth/login` | Login user | Public |
| `POST` | `/api/v1/auth/refresh` | Refresh access token | Public |
| `POST` | `/api/v1/auth/logout` | Logout user | Public |
| `POST` | `/api/v1/auth/forgot-password` | Kirim email reset password | Public |
| `POST` | `/api/v1/auth/reset-password` | Reset password | Public |
| `PATCH` | `/api/v1/auth/change-password` | Ubah password | Public |

## Users

| Method | Path | Description | Role |
|---|---|---|---|
| `GET` | `/api/v1/users/me` | Dapatkan profil user saat ini | Authenticated |
| `PATCH` | `/api/v1/users/me` | Update profil user saat ini | Authenticated |
| `GET` | `/api/v1/users` | List semua user (Admin) | Authenticated |
| `GET` | `/api/v1/users/{id}` | Dapatkan detail user berdasarkan ID (Admin) | Authenticated |
| `DELETE` | `/api/v1/users/{id}` | Hapus (soft delete) user (Super Admin) | Authenticated |
| `PATCH` | `/api/v1/users/{id}/role` | Update role user (Super Admin) | Authenticated |

## Categories

| Method | Path | Description | Role |
|---|---|---|---|
| `POST` | `/api/v1/categories` | Create a new category | Authenticated |
| `GET` | `/api/v1/categories` | Get all categories (public) | Public |
| `GET` | `/api/v1/categories/{id}` | Get category by ID (public) | Public |
| `PATCH` | `/api/v1/categories/{id}` | Update category | Authenticated |
| `DELETE` | `/api/v1/categories/{id}` | Delete category | Authenticated |

## Venues

| Method | Path | Description | Role |
|---|---|---|---|
| `POST` | `/api/v1/venues` | Create a new venue | Authenticated |
| `GET` | `/api/v1/venues` | Get all venues (public) | Public |
| `GET` | `/api/v1/venues/{id}` | Get venue by ID (public) | Public |
| `PATCH` | `/api/v1/venues/{id}` | Update venue | Authenticated |
| `DELETE` | `/api/v1/venues/{id}` | Delete venue | Authenticated |

## Events

| Method | Path | Description | Role |
|---|---|---|---|
| `POST` | `/api/v1/events` | Create a new event | Authenticated |
| `GET` | `/api/v1/events` | Search and list published events (public) | Public |
| `GET` | `/api/v1/events/my-events` | Get organizer own events | Authenticated |
| `GET` | `/api/v1/events/{id}` | Get event details (public) | Public |
| `PATCH` | `/api/v1/events/{id}` | Update event details | Authenticated |
| `DELETE` | `/api/v1/events/{id}` | Soft delete an event | Authenticated |
| `PATCH` | `/api/v1/events/{id}/publish` | Publish an event | Authenticated |
| `PATCH` | `/api/v1/events/{id}/cancel` | Cancel an event | Authenticated |

## Tickets

| Method | Path | Description | Role |
|---|---|---|---|
| `POST` | `/api/v1/events/{eventId}/ticket-types` | Create a new ticket type for an event | Authenticated |
| `GET` | `/api/v1/events/{eventId}/ticket-types` | Get all ticket types for an event (public) | Public |
| `PATCH` | `/api/v1/events/{eventId}/ticket-types/{ticketTypeId}` | Update ticket type details | Authenticated |
| `DELETE` | `/api/v1/events/{eventId}/ticket-types/{ticketTypeId}` | Delete a ticket type | Authenticated |
| `GET` | `/api/v1/tickets/my-tickets` | Get all tickets belonging to the current customer | Authenticated |
| `GET` | `/api/v1/tickets/{ticketId}/qr` | Get ticket QR code image | Authenticated |

## Check-in

| Method | Path | Description | Role |
|---|---|---|---|
| `POST` | `/api/v1/check-in` | Check-in a ticket using QR token | Authenticated |
| `POST` | `/api/v1/check-in/validate` | Validate a ticket without checking it in (read-only) | Authenticated |
| `GET` | `/api/v1/events/{eventId}/check-in/stats` | Get check-in statistics for an event | Authenticated |

## Orders

| Method | Path | Description | Role |
|---|---|---|---|
| `POST` | `/api/v1/orders/checkout` | Checkout and create a new order (reservasi tiket) | Authenticated |
| `PATCH` | `/api/v1/orders/{id}/cancel` | Cancel a pending order (Customer) | Authenticated |
| `GET` | `/api/v1/orders/my-orders` | Get order history for current customer | Authenticated |
| `GET` | `/api/v1/orders/events/{eventId}` | Get all orders for a specific event (Organizer/Admin) | Authenticated |
| `GET` | `/api/v1/orders` | List all orders across the system (Admin only) | Authenticated |
| `GET` | `/api/v1/orders/{id}` | Get specific order detail | Authenticated |

## Payments

| Method | Path | Description | Role |
|---|---|---|---|
| `POST` | `/api/v1/payments/{orderId}/simulate` | Simulate a payment for an order | Authenticated |
| `POST` | `/api/v1/payments/webhook/simulate` | Simulate a webhook callback from a payment gateway | Public |
| `GET` | `/api/v1/payments/{orderId}` | Get payment status by order ID | Authenticated |

## Notifications

| Method | Path | Description | Role |
|---|---|---|---|
| `GET` | `/api/v1/notifications/my-notifications` | Get current user notifications | Authenticated |

## Dashboard

| Method | Path | Description | Role |
|---|---|---|---|
| `GET` | `/api/v1/dashboard/summary` | Get overall dashboard summary for Admin | Authenticated |
| `GET` | `/api/v1/dashboard/organizer/summary` | Get dashboard summary for Organizer | Authenticated |
| `GET` | `/api/v1/dashboard/sales/events/{eventId}` | Get sales report for a specific event | Authenticated |
| `GET` | `/api/v1/dashboard/sales` | Get sales report grouped by period | Authenticated |
| `GET` | `/api/v1/dashboard/sales/export` | Export sales report as CSV | Authenticated |

