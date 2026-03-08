export function requireAdminAuth(request: Request): Response | null {
  const key = request.headers.get("Authorization")?.replace("Bearer ", "");
  if (!key || key !== process.env.ADMIN_API_KEY) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
