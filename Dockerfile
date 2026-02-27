FROM golang:alpine AS builder

WORKDIR /app

# Meng-copy modul go
COPY go.mod go.sum ./
RUN go mod download

# Meng-copy source code
COPY main.go ./

# Build aplikasi
RUN CGO_ENABLED=0 GOOS=linux go build -o mcp-server main.go

# Menggunakan alpine image untuk environment runtime
FROM alpine:latest

WORKDIR /app
COPY --from=builder /app/mcp-server .

# Endpoint standar untuk server (stdio)
ENTRYPOINT ["./mcp-server"]
