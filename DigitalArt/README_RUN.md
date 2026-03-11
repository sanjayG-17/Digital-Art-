# How to Run the Digital Art Backend

Since `mvn` is not globally installed on your system, you should use the included **Maven Wrapper** (`mvnw.cmd`).

### 1. Prerequisite: MySQL Database
Ensure your MySQL server is running and has a database named `digitalart`.
- **URL**: `jdbc:mysql://localhost:3306/digitalart`
- **Username**: `root`
- **Password**: `sanjay` (as configured in `application.properties`)

### 2. Run the Application
Open your terminal in `c:\Users\sanja\Downloads\DigitalArt\DigitalArt` and run:

```powershell
.\mvnw.cmd spring-boot:run
```

### 3. Verify
The server will start on **port 8081**. You can check the logs for:
`Started DigitalArtApplication in ... seconds`
