# Desain Arsitektur CQRS (Command Query Responsibility Segregation)

## Latar Belakang
Aplikasi akan dibangun menggunakan pendekatan arsitektur CQRS Ringan berbantuan `@nestjs/cqrs`. Meskipun secara teoretis CQRS memisahkan *write database* (Commands) dan *read database* (Queries), pada fase MVP ini **kami tetap menggunakan satu database PostgreSQL yang sama**.

Pemisahan difokuskan pada **segregasi tanggung jawab di level kode** (memisahkan model DTO, Handler, dan Service). Hal ini akan mencegah file service membengkak (God Object) dan memudahkan tim mengembangkan bagian read/write secara paralel.

## Diagram Arsitektur

```mermaid
graph TD
    Client(Frontend / Next.js) -->|HTTP Request| Controller
    
    subgraph NestJS Backend
        Controller -->|Read Data| QueryBus[Query Bus]
        Controller -->|Mutate Data| CommandBus[Command Bus]
        
        QueryBus --> QueryHandler(Query Handlers)
        CommandBus --> CommandHandler(Command Handlers)
        
        QueryHandler -->|Select| DB[(PostgreSQL)]
        CommandHandler -->|Insert / Update / Delete| DB
        
        CommandHandler -.->|Publish Event| EventBus[Event Bus / RabbitMQ]
    end

    subgraph Background Process
        EventBus --> Consumer(Event Consumers / Workers)
        Consumer -->|Send Email, Generate QR| Action[3rd Party / Ext Service]
    end
```

## Struktur Direktori Modul
Untuk menjaga kebersihan kode, folder structure setiap modul akan dipecah menjadi `commands` dan `queries`.

```
src/modules/event/
├── commands/
│   ├── create-event.command.ts
│   └── create-event.handler.ts
├── queries/
│   ├── get-event.query.ts
│   └── get-event.handler.ts
├── event.controller.ts
├── event.module.ts
└── event.service.ts
```

## Daftar Commands dan Queries

### Commands (Data Mutation)
Bertugas menangani pendaftaran, validasi, penulisan ke database, dan *event firing*.

- **Authentication & User**
  - `RegisterCommand`
  - `LoginCommand`
- **Event Management**
  - `CreateEventCommand`
  - `UpdateEventCommand`
  - `DeleteEventCommand`
  - `PublishEventCommand`
- **Order & Ticket**
  - `CreateOrderCommand` (Checkout tiket)
  - `CancelOrderCommand`
  - `SimulatePaymentCommand`
  - `CheckInTicketCommand`

### Queries (Data Retrieval)
Bertugas melayani permintaan data secepat mungkin tanpa menghasilkan *side-effect*.

- **Event Discovery**
  - `GetEventQuery` (Detail satu event)
  - `SearchEventsQuery` (Daftar event dengan filter/pagination)
- **Order Management**
  - `GetOrderHistoryQuery`
- **Analytics**
  - `GetDashboardSummaryQuery`
- **Gate Management**
  - `ValidateTicketQuery`
