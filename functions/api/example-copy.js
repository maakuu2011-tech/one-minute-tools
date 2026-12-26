const eventPattern = /^(subject-[1-3]|body-[1-4]|line-new-year-friend|line-new-year-work):([01])$/;

export function onRequestPost({ request, env }) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) {
    return new Response(null, { status: 403 });
  }

  const event = eventPattern.exec(request.headers.get("X-Copy-Event") ?? "");
  if (!event) return new Response(null, { status: 400 });
  if (!env.COPY_ANALYTICS) return new Response(null, { status: 503 });

  const [, exampleId, copied] = event;
  const page = exampleId.startsWith("line-")
    ? "line-reply-examples"
    : "deadline-extension-request-examples";

  env.COPY_ANALYTICS.writeDataPoint({
    indexes: [page],
    blobs: [exampleId],
    doubles: [1, Number(copied)],
  });
  return new Response(null, { status: 204 });
}
