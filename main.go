package main

import (
	"log"
	"os"
	"taskapi/config"
	"taskapi/handlers"
	"taskapi/repositories"
	"taskapi/services"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
)

func main() {
	// Memuat Env Variables (.env)
	if err := godotenv.Load(); err != nil {
		log.Println("Note: Tidak menemukan file .env / error parsing, akan menggunakan default OS scope Environment Variables")
	}

	// 1. Instansiasi Setup Database Connection
	mysqlDB, err := config.ConnectMySQL()
	if err != nil {
		log.Fatalf("Fatal: Gagal inisiasi pool instance ke MySQL: %v", err)
	}
	defer mysqlDB.Close()

	mongoClient, err := config.ConnectMongoDB()
	if err != nil {
		log.Fatalf("Fatal: Gagal inisiasi instance ke MongoDB: %v", err)
	}
	defer mongoClient.Disconnect(nil)

	mongoDB := mongoClient.Database(os.Getenv("MONGO_DB_NAME"))

	// 2. Setup Dependency Injection Stack Arsitektur Layered!
	// Repositories <- Koneksi Basis Data
	mysqlRepo := repositories.NewMySQLTaskRepository(mysqlDB)
	mongoRepo := repositories.NewMongoTaskRepository(mongoDB)
	
	// Service <- Repositori (Digabung agar Service bisa jalankan logika Dual-Write)
	taskService := services.NewTaskService(mysqlRepo, mongoRepo)
	
	// Handler <- Layanan Bisnis API
	taskHandler := handlers.NewTaskHandler(taskService)

	// 3. Konfigurasi Endpoint Router HTTP melalui pustaka GIN
	r := gin.Default()

	// REST Endpoint Routes Configuration
	r.POST("/task", taskHandler.CreateTask)
	r.GET("/tasks", taskHandler.GetAllTasks)
	r.GET("/task/:id", taskHandler.GetTaskByID)
	r.PUT("/task/:id", taskHandler.UpdateTask)
	r.DELETE("/task/:id", taskHandler.DeleteTask)

	port := os.Getenv("SERVER_PORT")
	if port == "" {
		port = "8080"
	}
	log.Printf("[API Server] Mulai memantau lalu lintas API pada port: %s\n", port)
	
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("Server mengalami insiden pemberhentian: %v", err)
	}
}
