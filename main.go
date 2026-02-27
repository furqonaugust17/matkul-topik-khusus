package main

import (
	"context"
	"fmt"
	"sync"
	"time"

	"github.com/mark3labs/mcp-go/mcp"
	"github.com/mark3labs/mcp-go/server"
)

type Task struct {
	ID        string `json:"id"`
	Title     string `json:"title"`
	Desc      string `json:"description"`
	Completed bool   `json:"completed"`
}

var (
	tasks  = make(map[string]Task)
	mu     sync.Mutex
	uptime = time.Now()
)

func main() {
	s := server.NewMCPServer("task-manager-mcp", "1.0.0")

	// 1. Tool: add_task
	addTool := mcp.NewTool("add_task",
		mcp.WithDescription("Menambahkan task baru ke dalam task manager"),
		mcp.WithString("title", mcp.Required(), mcp.Description("Judul dari task")),
		mcp.WithString("description", mcp.Description("Deskripsi detail dari task")),
	)
	s.AddTool(addTool, handleAddTask)

	// 2. Tool: list_tasks
	listTool := mcp.NewTool("list_tasks",
		mcp.WithDescription("Mendapatkan daftar semua task"),
	)
	s.AddTool(listTool, handleListTasks)

	// 3. Tool: complete_task
	completeTool := mcp.NewTool("complete_task",
		mcp.WithDescription("Menandai task sebagai selesai berdasarkan ID"),
		mcp.WithString("id", mcp.Required(), mcp.Description("ID dari task yang akan diselesaikan")),
	)
	s.AddTool(completeTool, handleCompleteTask)

	// 4. Resource: server_status
	s.AddResource(mcp.NewResource("status://server", "Server Status",
		mcp.WithResourceDescription("Menampilkan uptime dan statistik task dari server"),
		mcp.WithMIMEType("application/json"),
	), handleServerStatus)

	// 5. Prompt: task_summary
	s.AddPrompt(mcp.NewPrompt("task_summary",
		mcp.WithPromptDescription("Meminta model untuk membuat ringkasan task yang sedang berjalan"),
	), handleTaskSummary)

	// Start server via stdio
	if err := server.ServeStdio(s); err != nil {
		panic(err)
	}
}

func handleAddTask(ctx context.Context, request mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	mu.Lock()
	defer mu.Unlock()

	args, ok := request.Params.Arguments.(map[string]interface{})
	if !ok {
		return mcp.NewToolResultError("Invalid arguments"), nil
	}

	title, ok := args["title"].(string)
	if !ok || title == "" {
		return mcp.NewToolResultError("Title is required"), nil
	}

	desc, _ := args["description"].(string)
	id := fmt.Sprintf("task-%d", time.Now().UnixNano())

	tasks[id] = Task{
		ID:        id,
		Title:     title,
		Desc:      desc,
		Completed: false,
	}

	return mcp.NewToolResultText(fmt.Sprintf("Task berhasil ditambahkan dengan ID: %s", id)), nil
}

func handleListTasks(ctx context.Context, request mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	mu.Lock()
	defer mu.Unlock()

	if len(tasks) == 0 {
		return mcp.NewToolResultText("Belum ada task yang terdaftar."), nil
	}

	var output string
	for _, t := range tasks {
		status := "Pending"
		if t.Completed {
			status = "Completed"
		}
		output += fmt.Sprintf("- [%s] %s (ID: %s)\n  %s\n", status, t.Title, t.ID, t.Desc)
	}

	return mcp.NewToolResultText(output), nil
}

func handleCompleteTask(ctx context.Context, request mcp.CallToolRequest) (*mcp.CallToolResult, error) {
	mu.Lock()
	defer mu.Unlock()

	args, ok := request.Params.Arguments.(map[string]interface{})
	if !ok {
		return mcp.NewToolResultError("Invalid arguments"), nil
	}

	id, ok := args["id"].(string)
	if !ok || id == "" {
		return mcp.NewToolResultError("Task ID is required"), nil
	}

	task, exists := tasks[id]
	if !exists {
		return mcp.NewToolResultError(fmt.Sprintf("Task dengan ID %s tidak ditemukan", id)), nil
	}

	task.Completed = true
	tasks[id] = task

	return mcp.NewToolResultText(fmt.Sprintf("Task %s berhasil ditandai selesai.", id)), nil
}

func handleServerStatus(ctx context.Context, request mcp.ReadResourceRequest) ([]mcp.ResourceContents, error) {
	mu.Lock()
	defer mu.Unlock()

	pending := 0
	completed := 0
	for _, t := range tasks {
		if t.Completed {
			completed++
		} else {
			pending++
		}
	}

	content := fmt.Sprintf(`{
		"uptime_seconds": %f,
		"tasks": {
			"total": %d,
			"pending": %d,
			"completed": %d
		}
	}`, time.Since(uptime).Seconds(), len(tasks), pending, completed)

	return []mcp.ResourceContents{
		mcp.TextResourceContents{
			URI:  request.Params.URI,
			MIMEType: "application/json",
			Text: content,
		},
	}, nil
}

func handleTaskSummary(ctx context.Context, request mcp.GetPromptRequest) (*mcp.GetPromptResult, error) {
	return mcp.NewGetPromptResult("Minta AI membuat rangkuman yang memotivasi pengguna", []mcp.PromptMessage{
		{
			Role: mcp.RoleUser,
			Content: mcp.TextContent{
				Type: "text",
				Text: "Tolong panggil tool `list_tasks` untuk melihat semua task saat ini. Setelah itu, buatlah ringkasan task yang masih pending dan yang sudah selesai. Berikan kalimat penutup yang memotivasi!",
			},
		},
	}), nil
}
