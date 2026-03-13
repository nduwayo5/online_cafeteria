---
description: How to run the Online Cafeteria backend application
---

To run the application, follow these steps:

1. Ensure MySQL is running on your machine.
2. Open a terminal in the project root directory.
3. Run the following command to start the Spring Boot server:

```powershell
./gradlew bootRun
```

4. If you encounter a `JAVA_HOME` error, ensure that Java 17 is installed and added to your system's PATH.
5. The server will start on port 8080 by default. You can access the API at `http://localhost:8080/api/menu`.
