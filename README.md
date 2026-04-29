# Student CRUD Spring Boot Project (JDBC + PostgreSQL)

## Description
A simple Spring Boot application that performs CRUD operations on a `student` table using JDBC and exposes REST APIs. Uses PostgreSQL as the database.

## Features
- Layered architecture: Controller, Service, Repository
- CRUD operations: Create, Read, Update, Delete
- RESTful API endpoints
- Uses `JdbcTemplate` (no ORM)

## Requirements
- Java 17+
- Maven
- PostgreSQL

## Setup
1. **Create PostgreSQL Database**
   - Create a database named `studentdb`.
   - Update `src/main/resources/application.properties` with your DB username and password if different.
2. **Run the App**
   - Build and run using Maven:
     ```sh
     mvn spring-boot:run
     ```
3. **API Endpoints**
   - `POST   /students`      → Create a student
   - `GET    /students`      → Get all students
   - `GET    /students/{id}` → Get student by ID
   - `PUT    /students/{id}` → Update student
   - `DELETE /students/{id}` → Delete student

## Table Schema
See `src/main/resources/schema.sql` for table creation.

## Example JSON
```
{
  "name": "John Doe",
  "email": "john@example.com",
  "course": "Math"
}
```
