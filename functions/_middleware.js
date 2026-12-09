// Cloudflare Pages middleware for agent-friendly Markdown serving:
// 1. Serves native Hugo-generated Markdown when `Accept` prefers `text/markdown`.
// 2. Rewrites `/path.md` convenience URLs to `/path/index.md`.
// 3. Ensures `Vary: Accept` on HTML and negotiated Markdown responses so caches
//    never serve one representation to a client expecting the other.

function prefersMarkdown(acceptHeader) {
  if (!acceptHeader || !acceptHeader.toLowerCase().includes("text/markdown")) {
    return false;
  }

  let mdQ = 0;
  let htmlQ = 0;

  for (const part of acceptHeader.split(",")) {
    const segments = part.trim().toLowerCase().split(";");
    const mediaType = segments[0]?.trim();
    if (mediaType !== "text/markdown" && mediaType !== "text/html") {
      continue;
    }

    let q = 1;
    for (let i = 1; i < segments.length; i++) {
      const param = segments[i].trim();
      if (param.startsWith("q=")) {
        const parsed = Number.parseFloat(param.slice(2));
        if (!Number.isNaN(parsed)) {
          q = parsed;
        }
      }
    }

    if (mediaType === "text/markdown") {
      mdQ = Math.max(mdQ, q);
    } else if (mediaType === "text/html") {
      htmlQ = Math.max(htmlQ, q);
    }
  }

  return mdQ > 0 && mdQ >= htmlQ;
}

function appendVaryAccept(headers) {
  const existing = headers.get("Vary");
  if (!existing) {
    headers.set("Vary", "Accept");
    return;
  }
  const tokens = existing.split(",").map((v) => v.trim().toLowerCase());
  if (!tokens.includes("accept")) {
    headers.set("Vary", `${existing}, Accept`);
  }
}

function isNegotiablePath(pathname) {
  if (
    pathname === "/cv" ||
    pathname.startsWith("/cdn-cgi/") ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/uploads/")
  ) {
    return false;
  }

  const lastSegment = pathname.slice(pathname.lastIndexOf("/") + 1);
  if (lastSegment.includes(".") && !lastSegment.endsWith(".html")) {
    return false;
  }

  return true;
}

function toMarkdownAssetPath(pathname) {
  if (pathname === "/" || pathname === "/index.html") {
    return "/index.md";
  }
  if (pathname.endsWith("/index.html")) {
    return `${pathname.slice(0, -"/index.html".length)}/index.md`;
  }
  const trimmed = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return `${trimmed}/index.md`;
}

function toCanonicalHtmlUrl(url, mdAssetPath) {
  const canonical = new URL(url.origin);
  if (mdAssetPath === "/index.md") {
    canonical.pathname = "/";
  } else {
    canonical.pathname = `${mdAssetPath.slice(0, -"/index.md".length)}/`;
  }
  return canonical.toString();
}

async function fetchMarkdownAsset(context, url, mdAssetPath, includeVary) {
  const assetUrl = new URL(url.origin);
  assetUrl.pathname = mdAssetPath;

  const assetRes = await context.env.ASSETS.fetch(
    new Request(assetUrl.toString(), { method: context.request.method })
  );

  // Guard against Cloudflare Pages falling back to a 200/404 HTML page.
  const contentType = (assetRes.headers.get("content-type") || "").toLowerCase();
  if (assetRes.status !== 200 || contentType.includes("text/html")) {
    return null;
  }

  const headers = new Headers(assetRes.headers);
  headers.set("Content-Type", "text/markdown; charset=utf-8");
  headers.set("Link", `<${toCanonicalHtmlUrl(url, mdAssetPath)}>; rel="canonical"`);
  if (includeVary) {
    appendVaryAccept(headers);
  }

  return new Response(assetRes.body, {
    status: assetRes.status,
    headers,
  });
}

export async function onRequest(context) {
  const { request } = context;

  if (request.method !== "GET" && request.method !== "HEAD") {
    return context.next();
  }

  const url = new URL(request.url);
  const { pathname } = url;

  // Support `/blog/<slug>.md` and `/blog.md` in addition to `.../index.md`.
  if (pathname.endsWith(".md") && !pathname.endsWith("/index.md")) {
    const mdAssetPath = `${pathname.slice(0, -".md".length)}/index.md`;
    const mdResponse = await fetchMarkdownAsset(context, url, mdAssetPath, false);
    if (mdResponse) {
      return mdResponse;
    }
    return context.next();
  }

  // Serve Markdown when the client explicitly prefers `text/markdown`.
  if (isNegotiablePath(pathname) && prefersMarkdown(request.headers.get("Accept") || "")) {
    const mdAssetPath = toMarkdownAssetPath(pathname);
    const mdResponse = await fetchMarkdownAsset(context, url, mdAssetPath, true);
    if (mdResponse) {
      return mdResponse;
    }
  }

  const response = await context.next();
  const contentType = (response.headers.get("content-type") || "").toLowerCase();
  if (contentType.includes("text/html")) {
    const headers = new Headers(response.headers);
    appendVaryAccept(headers);
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  }

  return response;
}
