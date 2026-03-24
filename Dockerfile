# Use a reliable Java 8 runtime as a parent image
FROM eclipse-temurin:8-jre-alpine

# Set the working directory to /app
WORKDIR /app

# Copy the novel-front directory into the container at /app
COPY novel-front /app/

# Expose the port the app runs on (based on logs)
EXPOSE 8085

# Run the jar file
ENTRYPOINT ["java", "-jar", "-Dspring.profiles.active=prod", "novel-front.jar"]
