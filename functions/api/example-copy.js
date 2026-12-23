const eventPattern = /^(subject-[1-3]|body-[1-4]):([01])$/;

export function onRequestPost({ request, env }) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }

  const event = eventPattern.exec(request.headers.get("X-Copy-Event") ?? "");
  if (!event) return new Response(null, { status: 400 });
  if (!env.COPY_ANALYTICS) return new Response(null, { status: 503 });

  env.COPY_ANALYTICS.writeDataPoint({
    indexes: ["deadline-extension-request-examples"],
    blobs: [event[1]],
    doubles: [1, Number(event[2])],
  });
  return new Response(null, { status: 204 });
}
