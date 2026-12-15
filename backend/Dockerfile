FROM rust:1-bookworm AS build
WORKDIR /app
COPY Cargo.toml Cargo.lock tracks.json item-chances.json action.json ./
COPY src ./src
RUN cargo build --locked --release

FROM debian:bookworm-slim
COPY --from=build /app/target/release/apex-party /usr/local/bin/apex-party
ENV BIND_HOST=0.0.0.0
USER 10001
EXPOSE 8788
CMD ["apex-party"]
