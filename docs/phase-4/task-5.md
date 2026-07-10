# Phase 4 — Order Module, CQRS & Order Expiry (Hari ke-6 s/d 7)

## Task 5: CQRS Pattern Implementation

**Tujuan:** Mengorganisasi codebase agar command dan query terpisah secara eksplisit sesuai arsitektur CQRS ringan.

---

### Sub-task

#### 5.1 Install NestJS CQRS Module

- [ ] Install `@nestjs/cqrs`
- [ ] Import `CqrsModule` di setiap module yang menggunakan command/query
- [ ] Pastikan `CommandBus` dan `QueryBus` bisa di-inject di controller

#### 5.2 Refactor — Buat Base Command & Query Pattern

- [ ] Buat base class/interface untuk Command:
  ```typescript
  // Setiap command punya payload yang jelas
  export class CreateEventCommand {
    constructor(
      public readonly userId: string,
      public readonly dto: CreateEventDto
    ) {}
  }
  ```
- [ ] Buat base class/interface untuk Query:
  ```typescript
  export class GetEventQuery {
    constructor(public readonly eventId: string) {}
  }
  ```
- [ ] Buat handler pattern:
  ```typescript
  @CommandHandler(CreateEventCommand)
  export class CreateEventHandler implements ICommandHandler<CreateEventCommand> {
    async execute(command: CreateEventCommand): Promise<Event> { ... }
  }
  ```

#### 5.3 Refactor Controller — Gunakan CommandBus & QueryBus

- [ ] Refactor semua controller agar menggunakan `CommandBus` dan `QueryBus`:
  ```typescript
  @Post()
  async create(@Body() dto: CreateEventDto, @CurrentUser() user: User) {
    return this.commandBus.execute(new CreateEventCommand(user.id, dto));
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.queryBus.execute(new GetEventQuery(id));
  }
  ```
- [ ] Refactor modules yang sudah dibuat:
  - [ ] Auth Module (Register, Login = Commands; Profile = Query)
  - [ ] User Module (UpdateRole = Command; ListUsers, GetUser = Query)
  - [ ] Category Module (Create/Update/Delete = Commands; List/Get = Queries)
  - [ ] Venue Module (Create/Update/Delete = Commands; List/Get = Queries)
  - [ ] Event Module (Create/Update/Publish/Delete = Commands; List/Get/Search = Queries)
  - [ ] Ticket Module (Create/Update/Delete = Commands; List = Query)
  - [ ] Order Module (Checkout/Cancel = Commands; History/Detail = Queries)
  - [ ] Payment Module (Simulate = Command; GetStatus = Query)

#### 5.4 Folder Structure per Module

- [ ] Reorganisasi setiap module menjadi struktur CQRS:
  ```
  src/modules/{module-name}/
  ├── commands/
  │   ├── impl/
  │   │   ├── create-{entity}.command.ts
  │   │   └── update-{entity}.command.ts
  │   └── handlers/
  │       ├── create-{entity}.handler.ts
  │       └── update-{entity}.handler.ts
  ├── queries/
  │   ├── impl/
  │   │   ├── get-{entity}.query.ts
  │   │   └── list-{entity}.query.ts
  │   └── handlers/
  │       ├── get-{entity}.handler.ts
  │       └── list-{entity}.handler.ts
  ├── dto/
  │   ├── create-{entity}.dto.ts
  │   └── update-{entity}.dto.ts
  ├── {module-name}.controller.ts
  ├── {module-name}.module.ts
  └── {module-name}.service.ts  (opsional, untuk shared logic)
  ```

#### 5.5 Event Bus (Domain Events)

- [ ] Buat domain events yang bisa dipublish oleh command handlers:
  ```typescript
  export class OrderCreatedEvent {
    constructor(public readonly orderId: string, public readonly userId: string) {}
  }
  ```
- [ ] Register event handlers:
  ```typescript
  @EventsHandler(OrderCreatedEvent)
  export class OrderCreatedHandler implements IEventHandler<OrderCreatedEvent> {
    handle(event: OrderCreatedEvent) {
      // Publish ke RabbitMQ (diimplementasi di Phase 5)
    }
  }
  ```
- [ ] Daftar domain events yang perlu dibuat (persiapan untuk RabbitMQ):
  - [ ] `OrderCreatedEvent`
  - [ ] `OrderCancelledEvent`
  - [ ] `OrderExpiredEvent`
  - [ ] `PaymentCompletedEvent`
  - [ ] `TicketCheckedInEvent`

---

### Kriteria Selesai (Definition of Done)

- [ ] Semua module menggunakan CommandBus dan QueryBus
- [ ] Command dan Query terpisah di folder masing-masing
- [ ] Controller tidak langsung memanggil service/repository, melainkan via Bus
- [ ] Domain events terdefinisi dan siap digunakan oleh RabbitMQ consumers
- [ ] Codebase terorganisasi sesuai CQRS ringan
