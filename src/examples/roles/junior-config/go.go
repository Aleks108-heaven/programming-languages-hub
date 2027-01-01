package main

import (
	"errors"
	"os"
)

type Config struct {
	DatabaseURL string
	Port        string
}

// Read configuration from the environment; fail fast if it is missing
func loadConfig() (Config, error) {
	url, ok := os.LookupEnv("DATABASE_URL")
	if !ok || url == "" {
		return Config{}, errors.New("DATABASE_URL is not set")
	}
	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}
	return Config{DatabaseURL: url, Port: port}, nil
}
