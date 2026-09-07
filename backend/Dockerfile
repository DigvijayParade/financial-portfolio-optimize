# ── Stage 1: Build the JAR ───────────────────────────────────────────────────
FROM eclipse-temurin:17-jdk-alpine AS build

# Install Maven (avoids needing the mvnw Linux wrapper)
RUN apk add --no-cache maven

WORKDIR /app

# Copy pom first for dependency caching
COPY pom.xml .
RUN mvn dependency:go-offline -q

# Copy source and build
COPY src src
RUN mvn clean package -DskipTests -q

# ── Stage 2: Run the JAR ─────────────────────────────────────────────────────
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/portfolio-optimizer-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
