FROM node:24-bookworm-slim AS build
WORKDIR /app
ADD racing.tar.gz ./
COPY bundle.mjs native.mjs simulation.mjs transport.mjs lobby.mjs ./backend/
RUN npm ci --omit=dev --no-audit --no-fund && node backend/bundle.mjs && ./node_modules/.bin/vite build

FROM rust:1-bookworm AS native
WORKDIR /backend
COPY Cargo.toml Cargo.lock build.rs dashboard.html ./
COPY src ./src
COPY vendor ./vendor
COPY --from=build /app/backend/target/ ./target/
RUN cargo build --locked --release

FROM debian:bookworm-slim
WORKDIR /app
COPY --from=build /app/dist ./dist
COPY --from=native /backend/target/release/apex-party /usr/local/bin/apex-party
RUN mkdir .local && chown 1000:1000 .local
USER 1000:1000
EXPOSE 10000
CMD ["apex-party"]
